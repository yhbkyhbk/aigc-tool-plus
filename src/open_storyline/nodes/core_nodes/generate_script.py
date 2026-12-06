from typing import Any, Dict
import re

from open_storyline.nodes.core_nodes.base_node import BaseNode, NodeMeta
from open_storyline.nodes.node_state import NodeState
from open_storyline.nodes.node_schema import GenerateScriptInput
from src.open_storyline.utils.prompts import get_prompt
from open_storyline.utils.parse_json import parse_json_dict, parse_json_list
from open_storyline.utils.register import NODE_REGISTRY

@NODE_REGISTRY.register()
class GenerateScriptNode(BaseNode):
    meta = NodeMeta(
        name="generate_script",
        description="Generate video script/copy that can be used to synthesize voice-over or be directly applied as video subtitles"\
            "Support lyrical, humorous, and casual styles, and consider using the `subtitle_imitation_skill` for special styles.",
        node_id="generate_script",
        node_kind="generate_script",
        require_prior_kind=['split_shots','group_clips','understand_clips'],
        default_require_prior_kind=['split_shots','group_clips'],
        next_available_node=['generate_voiceover'],
    )

    input_schema = GenerateScriptInput

    async def default_process(
        self,
        node_state: NodeState,
        inputs: Dict[str, Any],
    ) -> Any:
        return {
            "group_scripts": [],
            "title": "",
        }

    async def process(self, node_state: NodeState, inputs: Dict[str, Any]) -> Any:
        clip_info = inputs["split_shots"]["clips"]
        clip_captions = inputs["understand_clips"]["clip_captions"]
        overall = inputs["understand_clips"]["overall"]
        groups = inputs["group_clips"]["groups"]
        user_request = inputs["user_request"]
        llm = node_state.llm

        duration_lookup = _build_duration_lookup(clip_info)
        caption_lookup = _build_caption_lookup(clip_captions)

        group_ids: list[str] = [g.get("group_id","") for g in (groups or []) if g.get("group_id")]

        if not group_ids:
            node_state.node_summary.info_for_user("no available group, cannot generate script")
            return {"group_scripts": [], 'title': ""}
        
        custom_script = inputs.get("custom_script", {})
        if len(custom_script) > 0:
            try:
                group_scripts = []
                subtitle_index = 1

                validate_subtitle_format(custom_script)
                edit_group_scripts = custom_script['group_scripts']
                # fill subtitle_units
                for i in range(len(edit_group_scripts)):
                    raw_text = edit_group_scripts[i]['raw_text']
                    units, subtitle_index = _make_subtitle_units(
                        raw_text=raw_text,
                        subtitle_start_index=subtitle_index,
                    )
                    group_scripts.append({
                        "group_id": edit_group_scripts[i]['group_id'],
                        "raw_text": raw_text,
                        "subtitle_units": units
                    })

                custom_script = {"group_scripts": group_scripts, "title": custom_script.get('title', '')}
                _report_script_ready(node_state, len(group_scripts))
                return custom_script
            except Exception as e:
                node_state.node_summary.info_for_llm(f"generate script failed: {type(e).__name__}: {e}")
                node_state.node_summary.info_for_user("custom_script format is invalid, fallback to auto generation.")

        system_prompt = get_prompt("generate_script.system", lang=node_state.lang)
        is_chinese = node_state.lang == "zh"
        if not user_request or user_request == "":
            user_request = "No requirements"

        product_facts = [str(f).strip() for f in (inputs.get("product_facts") or []) if str(f).strip()]
        group_durations = {
            g.get("group_id", ""): sum(float(duration_lookup.get(cid, 0.0)) for cid in (g.get("clip_ids") or []))
            for g in groups or []
        }
        total_duration = sum(group_durations.values())
        target_ms = inputs.get("target_duration_ms")
        # Size the narration to the requested length when there is one, otherwise to the footage.
        duration_scale = (target_ms / 1000.0 / total_duration) if target_ms and total_duration > 0 else 1.0
        budgets = {
            gid: _estimate_script_budget(duration * duration_scale, node_state.lang)
            for gid, duration in group_durations.items()
        }
        product_block = _product_facts_block(product_facts, is_chinese)

        group_text_map: dict[str, str] = {}
        script_title = ""
        missing_ids = group_ids
        feedback: list[str] = []
        max_attempts = 3
        for attempt in range(1, max_attempts + 1):
            missing_set = set(missing_ids)
            remaining_groups = [g for g in groups if g.get("group_id") in missing_set]
            groups_block = _build_groups_block_for_script(remaining_groups, duration_lookup, caption_lookup, budgets)
            user_prompt = get_prompt(
                "generate_script.user", lang=node_state.lang, user_request=user_request,
                overall=overall, groups=groups_block,
            ) + product_block
            if feedback:
                user_prompt += "\n\n" + ("上一版文案需要修改：" if is_chinese else "Revise the previous script:") + "\n- " + "\n- ".join(feedback)
            elif attempt > 1:
                retry_instruction = (
                    "前一次响应未包含以下分组的可用文案。只输出一个 JSON 对象，"
                    "在 group_scripts 中逐一填写这些原始 group_id 及非空 raw_text："
                    if is_chinese else
                    "The previous response was missing usable scripts for these groups. "
                    "Return only a JSON object with a group_scripts array, using the exact group_id "
                    "and nonempty raw_text for each of: "
                )
                user_prompt += "\n\n" + retry_instruction + ", ".join(missing_ids)
            raw = await llm.complete(
                system_prompt=system_prompt,
                user_prompt=user_prompt,
                temperature=0.1,
                top_p=0.9,
                max_tokens=4096,
                model_preferences=None,
            )
            try:
                texts, title = _parse_script_response(raw, missing_ids)
            except ValueError as exc:
                node_state.node_summary.info_for_llm(f"Script response {attempt}/{max_attempts} failed: {exc}")
                continue
            group_text_map.update(texts)
            script_title = script_title or title
            missing_ids = [gid for gid in missing_ids if gid not in texts]
            if missing_ids:
                feedback = []
                continue
            feedback = _script_feedback(group_ids, group_text_map, budgets, product_facts, is_chinese)
            if not feedback:
                break
            node_state.node_summary.info_for_llm(f"Script check {attempt}/{max_attempts}: " + " ".join(feedback))
            if attempt < max_attempts:
                missing_ids = group_ids  # rewrite every group so facts can move between groups

        if missing_ids:
            missing = ", ".join(missing_ids)
            message = (
                f"模型尝试生成 {max_attempts} 次，仍缺少以下分组的可用文案：{missing}。"
                if is_chinese else
                f"No usable script text for {missing} after {max_attempts} attempts."
            )
            raise ValueError(message)
        if feedback:
            node_state.node_summary.add_warning("Script still has issues after retries: " + " ".join(feedback))
            node_state.node_summary.info_for_user(
                ("文案仍有问题：" if is_chinese else "The script still has issues: ") + " ".join(feedback)
            )

        group_scripts: list[dict[str, Any]] = []
        subtitle_index = 1

        for g in groups or []:
            gid = g.get("group_id", "")
            if not gid:
                continue

            raw_text = group_text_map[gid]
            units, subtitle_index = _make_subtitle_units(
                raw_text=raw_text,
                subtitle_start_index=subtitle_index,
            )

            group_scripts.append(
                {
                    "group_id": gid,
                    "raw_text": raw_text,
                    "subtitle_units": units,
                }
            )

        _report_script_ready(node_state, len(group_scripts))
        return {
            "group_scripts": group_scripts,
            "title": script_title,
        }


def _report_script_ready(node_state: NodeState, count: int) -> None:
    if not count:
        return
    message = (
        f"已生成 {count} 段文案，可用于配音和时间线编排。"
        if node_state.lang == "zh" else
        f"Generated {count} script sections for voiceover and timeline planning."
    )
    node_state.node_summary.info_for_user(message)
    node_state.node_summary.info_for_llm("Use read_node_history to read the generated script if needed.")


def _parse_script_response(raw: str, group_ids: list[str]) -> tuple[dict[str, str], str]:
    if not isinstance(raw, str) or not raw.strip():
        raise ValueError("Model returned an empty script response.")

    try:
        obj = parse_json_dict(raw)
    except ValueError:
        obj = {}
    texts = _extract_group_text_map(obj, group_ids)
    title = str(obj.get("title") or "").strip()
    if texts:
        return texts, title

    texts = _extract_group_text_map(parse_json_list(raw), group_ids)
    if not texts:
        raise ValueError("The script response contains no matching group_id with nonempty text.")
    return texts, title


def _build_duration_lookup(clip_info: list[dict[str, Any]]) -> dict[str, float]:
    """
    clip_id -> duration_sec
    """
    default_duration = 2.0 # HACK: default image second for estimate group durations
    out: dict[str, float] = {}
    for item in clip_info or []:
        cid = item.get("clip_id")
        if not cid:
            continue
        src = item.get("source_ref") or {}
        dur = src.get("duration", 0) / 1000.0
        if dur == 0.0:
            dur = default_duration
        out[cid] = dur
    return out

def _build_caption_lookup(clip_captions: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    """
    clip_id -> caption_obj
    """

    out: dict[str, dict[str, Any]] = {}
    for item in clip_captions:
        if not isinstance(item, dict):
            continue
        cid = item.get("clip_id")
        if cid:
            out[cid] = item
    return out

def _estimate_script_budget(duration_sec: float, lang: str = "zh") -> dict[str, Any]:
    """
    Estimate the narration length that fits a duration: Chinese in characters, English in words.
    """
    duration_sec = max(0.0, float(duration_sec or 0.0))
    if lang == "zh":
        low, high, unit, floor = 3.5, 4.5, "chars", 8
    else:
        low, high, unit, floor = 1.8, 2.3, "words", 4  # Qwen3-TTS English runs ~2.1 words/s
    min_len = max(int(round(duration_sec * low)), floor)
    max_len = max(int(round(duration_sec * high)), min_len + (6 if unit == "chars" else 2))
    return {"duration_sec": duration_sec, "min_chars": min_len, "max_chars": max_len, "unit": unit}


_CJK_RE = re.compile(r"[\u3400-\u9fff\uf900-\ufaff]")
_NUMBER_RE = re.compile(r"\d+(?:[.,]\d+)*")
_NUMBER_WORDS = {
    1: ("one", "一"), 2: ("two", "两", "二"), 3: ("three", "三"), 4: ("four", "四"), 5: ("five", "五"),
    6: ("six", "六"), 7: ("seven", "七"), 8: ("eight", "八"), 9: ("nine", "九"), 10: ("ten", "十"),
    12: ("twelve", "十二"), 24: ("twenty-four", "twenty four", "二十四"),
}


def _script_length(text: str, unit: str) -> int:
    if unit == "chars":
        return len(_CJK_RE.findall(text)) + len(re.findall(r"[A-Za-z]+|\d+(?:\.\d+)?", text))
    return len(re.findall(r"[A-Za-z0-9]+(?:[.'’-][A-Za-z0-9]+)*%?", text))


def _number_mentioned(number: str, text: str) -> bool:
    plain = number.replace(",", "")
    if re.search(rf"(?<![\d.]){re.escape(plain)}(?![\d]|\.\d)", text.replace(",", "")):
        return True
    if "." not in plain and int(plain) in _NUMBER_WORDS:
        lowered = text.lower()
        return any(word in lowered for word in _NUMBER_WORDS[int(plain)])
    return False


def _product_facts_block(product_facts: list[str], is_chinese: bool) -> str:
    if not product_facts:
        return ""
    facts = "\n".join(f"- {fact}" for fact in product_facts)
    if is_chinese:
        return (
            "\n\n【产品视频要求，优先于上面的风格设定】\n"
            "这是产品介绍视频：用客观的第三人称讲解，不要用“我”，不要写使用感受或体验故事。\n"
            "只能使用下面的产品信息，每一条都必须在文案中出现（可分布在不同分组）。"
            "不要添加任何其他功效、效果、成分、评价或承诺。\n"
            "镜头描述只用于决定每组讲哪条信息，不要逐字描写画面里的形状、颜色或动画。\n"
            "每组写完整通顺的句子，数字保留原样（如 3.5%、50毫升）。\n"
            f"产品信息：\n{facts}"
        )
    return (
        "\n\n[Product video rules — these override the style settings above]\n"
        "This is a product video: use a neutral third-person presenter voice. Do not write in the first "
        "person or describe personal experiences.\n"
        "Use only the product facts below. Every fact must appear at least once (spread them across groups). "
        "Do not add any other claims, results, ingredients, reviews or promises.\n"
        "Use the clip descriptions only to decide which fact fits which group; do not narrate shapes, "
        "colours or animation literally.\n"
        "Write complete, natural sentences, not one- or two-word fragments. Keep numbers as given "
        "(e.g. 3.5%, 50 ml).\n"
        f"Product facts:\n{facts}"
    )


def _script_feedback(
    group_ids: list[str],
    group_text_map: dict[str, str],
    budgets: dict[str, dict[str, Any]],
    product_facts: list[str],
    is_chinese: bool,
) -> list[str]:
    """Return concrete revision requests, or an empty list when the script passes."""
    feedback: list[str] = []
    full_text = " ".join(group_text_map.get(gid, "") for gid in group_ids)
    for fact in product_facts:
        numbers = _NUMBER_RE.findall(fact)
        if numbers and not all(_number_mentioned(n, full_text) for n in numbers):
            feedback.append(f"缺少产品信息：{fact}" if is_chinese else f"Missing product fact: {fact}")
    for gid in group_ids:
        budget = budgets.get(gid) or {}
        unit = budget.get("unit", "chars")
        length = _script_length(group_text_map.get(gid, ""), unit)
        if length > budget.get("max_chars", 10**9) * 1.25:
            feedback.append(
                f"{gid} 太长（{length} 字），请缩短到 {budget['min_chars']}~{budget['max_chars']} 字"
                if is_chinese else
                f"{gid} is too long ({length} {unit}); shorten it to {budget['min_chars']}~{budget['max_chars']} {unit}"
            )
        if unit == "words" and product_facts:
            fragments = [p for p in _split_by_comma(group_text_map.get(gid, "")) if len(p.split()) <= 2]
            if len(fragments) > 1:
                feedback.append(f"{gid} uses fragments ({', '.join(fragments[:3])}); write complete sentences")
    return feedback


def _build_groups_block_for_script(
    groups: list[dict[str, Any]],
    duration_lookup: dict[str, float],
    caption_lookup: dict[str, dict[str, Any]],
    budgets: dict[str, dict[str, Any]] | None = None,
    *,
    max_caption_len: int = 120,
) -> str:
    """
    Combine groups, clip captions, and duration budget into a prompt 
    for LLM to generate script for each group.
    """

    blocks: list[str] = []

    for g in groups or []:
        gid = g.get("group_id", "")
        clip_ids = g.get("clip_ids") or []
        if not gid or not isinstance(clip_ids, list) or not clip_ids:
            continue

        group_summary = (g.get("summary") or "").strip()

        # Duration per group
        duration_sec = 0.0
        for cid in clip_ids:
            duration_sec += float(duration_lookup.get(cid, 0.0))
        budget = (budgets or {}).get(gid) or _estimate_script_budget(duration_sec)
        unit = " words" if budget.get("unit") == "words" else ""

        lines: list[str] = []
        lines.append(f"[group_id={gid}]")
        if group_summary:
            lines.append(f"summary: {group_summary}")
        lines.append(f"duration_sec: {budget['duration_sec']:.2f}")
        lines.append(f"script_chars_budget: {budget['min_chars']}~{budget['max_chars']}{unit}")

        lines.append("clips:")
        for cid in clip_ids:
            cap_obj = caption_lookup.get(cid, {})
            cap_text = cap_obj.get("caption", "")
            sem = cap_obj.get("semantic") or {}
            kw = sem.get("keywords") or []
            mood = sem.get("mood") or []
            kw_s = "、".join([x for x in kw if isinstance(x, str)])[:40]
            mood_s = "、".join([x for x in mood if isinstance(x, str)])[:30]

            dur = duration_lookup.get(cid, 0.0)

            lines.append(f"- {cid} ({dur:.2f}s): {cap_text}")
            if kw_s or mood_s:
                lines.append(f"  tags_hint: keywords={kw_s} | mood={mood_s}")

        blocks.append("\n".join(lines))

    return "\n\n".join(blocks).strip()

def _extract_group_text_map(obj: Any, group_ids: list[str]) -> dict[str, str]:
    """
    Extract {group_id: raw_text} mapping from LLM JSON output.
    Compatible with several common output formats:
    1) {"scripts":[{"group_id":"group_0001","raw_text":"..."}, ...]}
    2) {"group_scripts":[{"group_id":"...","raw_text":"..."}, ...]}
    3) {"group_0001":"...", "group_0002":"..."}
    4) [{"group_id":"...","raw_text":"..."}]
    """
    gid_set = set(group_ids)
    out: dict[str, str] = {}

    def _add(gid: Any, text: Any):
        if isinstance(gid, str) and gid in gid_set and isinstance(text, str) and text.strip():
            out[gid] = text.strip()

    if isinstance(obj, dict):
        # List type
        for key in ("scripts", "group_scripts", "results"):
            v = obj.get(key)
            if isinstance(v, list):
                for item in v:
                    if isinstance(item, dict):
                        gid = item.get("group_id")
                        text = item.get("raw_text") or item.get("text") or item.get("script")
                        _add(gid, text)

        # Mapping type: {"group_0001":"..."}
        for gid in group_ids:
            if gid in obj and isinstance(obj[gid], str):
                _add(gid, obj[gid])

        return out

    if isinstance(obj, list):
        for item in obj:
            if isinstance(item, dict):
                gid = item.get("group_id")
                text = item.get("raw_text") or item.get("text") or item.get("script")
                _add(gid, text)
        return out

    raise ValueError("Unable to recognize LLM output structure")


# Chinese punctuation always ends a caption. ASCII punctuation only does when followed by
# whitespace or the end, so "3.5 ml", "1,000" and "v2.0" stay in one caption.
_SPLIT_RE = re.compile(r"[，。！？]+|[,.!?]+(?=\s|$)")


def _split_by_comma(raw_text: str) -> list[str]:
    """
    Split narration into caption units at Chinese/English commas and sentence ends. Remove empty segments.
    """
    if not isinstance(raw_text, str):
        return []
    s = raw_text.strip().replace("\n", "，")
    parts = [p.strip() for p in _SPLIT_RE.split(s) if p and p.strip()]
    return parts


def _make_subtitle_units(
    raw_text: str,
    subtitle_start_index: int,
) -> tuple[list[dict[str, Any]], int]:
    """
    Generate subtitle_units for a certain group, return (units, next_global_index)
    unit_id increments globally: subtitle_0001, subtitle_0002 ...
    """
    parts = _split_by_comma(raw_text)
    if not parts and raw_text.strip():
        parts = [raw_text.strip()]

    units: list[dict[str, Any]] = []
    cur = subtitle_start_index
    for idx_in_group, text in enumerate(parts):
        units.append(
            {
                "unit_id": f"subtitle_{cur:04d}",
                "index_in_group": idx_in_group,
                "text": text,
            }
        )
        cur += 1
    return units, cur

def validate_subtitle_format(data: dict[str, Any]):
    if "group_scripts" not in data:
        raise ValueError("input missing field 'group_scripts'")

    if "title" not in data:
        raise ValueError("input missing field 'title'")
    for group in data["group_scripts"]:
        if "group_id" not in group:
            raise ValueError("group missing field 'group_id'")
        if "raw_text" not in group:
            raise ValueError("group missing field 'raw_text'")

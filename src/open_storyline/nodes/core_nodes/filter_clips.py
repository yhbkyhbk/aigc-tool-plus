from typing import Any, Dict

from open_storyline.nodes.core_nodes.base_node import BaseNode, NodeMeta
from open_storyline.nodes.node_state import NodeState
from open_storyline.nodes.node_schema import FilterClipsInput
from src.open_storyline.utils.prompts import get_prompt
from open_storyline.utils.parse_json import parse_json_dict, parse_json_list
from open_storyline.utils.register import NODE_REGISTRY

@NODE_REGISTRY.register()
class FilterClipsNode(BaseNode):

    meta = NodeMeta(
        name="filter_clips",
        description="Filter clips based on their descriptions according to user requirements. Depends on the results from the understand_clips tool",
        node_id="filter_clips",
        node_kind="filter_clips",
        require_prior_kind=['split_shots','understand_clips'],
        default_require_prior_kind=['split_shots','understand_clips'],
        next_available_node=['group_clips'],
    )

    input_schema = FilterClipsInput

    def _parse_input(self, node_state: NodeState, inputs: Dict[str, Any]):
        clip_captions = inputs["understand_clips"].get("clip_captions")
        clip_info = inputs["split_shots"]["clips"]
        duration_lookup = _build_duration_lookup(clip_info)
        clip_captions=_add_input_duration(clip_captions,duration_lookup)

        input_clip_ids: list[str] = [
            (c.get("clip_id")) for c in clip_captions
        ]
        inputs["input_clip_ids"] = input_clip_ids
        inputs["clip_captions"] = clip_captions
        return inputs


    async def default_process(
        self,
        node_state,
        inputs: Dict[str, Any],
    ) -> Any:
        clip_captions = inputs["understand_clips"].get("clip_captions")
        
        node_state.node_summary.info_for_user("Using all clips")
        return {
            "clip_captions": clip_captions,
            "selected": inputs["input_clip_ids"],
        }

    async def process(self, node_state: NodeState, inputs: Dict[str, Any]) -> Any:
        clip_captions = inputs["clip_captions"]
        user_request = inputs["user_request"]
        input_clip_ids = inputs["input_clip_ids"]
        is_chinese = node_state.lang == "zh"

        # Retain strictly more than 80% of the input and at least five clips when available.
        max_removed = max(0, (len(input_clip_ids) - 1) // 5)
        if not (user_request or "").strip() or max_removed == 0:
            node_state.node_summary.info_for_user("已保留全部片段。" if is_chinese else "Using all clips.")
            return {
                "clip_captions": clip_captions,
                "selected": input_clip_ids,
            }

        system_prompt = get_prompt("filter_clips.system", lang=node_state.lang)
        user_prompt = get_prompt(
            "filter_clips.user",
            lang=node_state.lang,
            user_request=user_request,
            clip_captions=_build_clips_block(clip_captions),
            max_removed=max_removed,
        )
        last_error = None
        for attempt in range(2):
            prompt = user_prompt
            if attempt:
                prompt += (
                    '\n上一次响应无效。只返回包含 remove_clip_ids 数组的 JSON 对象，使用原始片段 ID。'
                    if is_chinese else
                    '\nThe previous response was invalid. Return only a JSON object with a '
                    'remove_clip_ids array containing original clip IDs.'
                )
            raw = await node_state.llm.complete(
                system_prompt=system_prompt,
                user_prompt=prompt,
                temperature=0.1,
                top_p=0.9,
                max_tokens=2048,
            )
            try:
                try:
                    selection = parse_json_dict(raw)
                except ValueError:
                    selection = {"remove_clip_ids": parse_json_list(raw)}
                selected = _extract_selected_ids(selection, input_clip_ids, max_removed)
            except (TypeError, ValueError) as exc:
                last_error = exc
                node_state.node_summary.debug_for_dev(f"Invalid clip filter response on attempt {attempt + 1}: {exc}")
                continue

            node_state.node_summary.info_for_user(
                f"筛选完成，保留 {len(selected)} / {len(input_clip_ids)} 个片段。"
                if is_chinese else
                f"Clip filtering complete. Kept {len(selected)} of {len(input_clip_ids)} clips."
            )
            return {"clip_captions": clip_captions, "selected": selected}

        raise ValueError(
            "素材筛选已重试一次，模型仍未返回有效的筛选结果。"
            if is_chinese else
            "Clip filtering failed after a retry because the model returned an invalid selection."
        ) from last_error

def _add_input_duration(clip_captions:list[dict[str, Any]],clip_durations: dict[str, float]) -> Any:
    for i in range(len(clip_captions)):
        clip_id=clip_captions[i].get('clip_id','')
        if not clip_id:continue
        if clip_id in clip_durations:
            clip_captions[i]['duration']=clip_durations[clip_id]
    return clip_captions


def _build_duration_lookup(clip_info: list[dict[str, Any]]) -> dict[str, float]:
    """
    clip_id -> duration_sec
    """
    out: dict[str, float] = {}
    for item in clip_info or []:
        cid = item.get("clip_id")
        if not cid:
            continue
        src = item.get("source_ref") or {}
        dur = src.get("duration", 0) / 1000.0
        if dur==0.0:dur=2.0
        out[cid] = dur
    return out


def _extract_selected_ids(
    obj: dict[str, Any],
    input_clip_ids: list[str],
    max_removed: int,
) -> list[str]:
    removed = obj.get("remove_clip_ids")
    if not isinstance(removed, list) or any(not isinstance(cid, str) for cid in removed):
        raise ValueError('"remove_clip_ids" must be a list of clip IDs')

    removed_ids = set(removed)
    if len(removed_ids) != len(removed) or not removed_ids.issubset(input_clip_ids):
        raise ValueError('"remove_clip_ids" must contain unique IDs from the input')
    if len(removed_ids) > max_removed:
        raise ValueError(f"Cannot remove more than {max_removed} clips")

    return [cid for cid in input_clip_ids if cid not in removed_ids]

def _build_clips_block(clip_captions: list[dict[str, Any]]) -> str:
    """
    Construct clips into stable text blocks
    """
    blocks: list[str] = []
    for clip in clip_captions:
        cid = clip.get("clip_id", "")
        caption = clip.get("caption", "")
        block = (
            f"[clip_id={cid}]\n"
            f"caption: {caption}\n"
            f"duration: {clip.get('duration', 'unknown')}\n"
            f"aes_score: {clip.get('aes_score', 'unknown')}\n"
        )
        blocks.append(block)
    return "\n".join(blocks).strip() + "\n"

用户要求：{{user_request}}
最多排除 {{max_removed}} 个片段。请判断下列片段中哪些应从本次剪辑排除。
{{clip_captions}}
只输出一个 JSON 对象，格式为 {"remove_clip_ids": []}。
将需要排除的片段 ID 填入数组。如果所有片段都应保留，则返回空数组。

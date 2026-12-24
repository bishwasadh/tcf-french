The woman's and the man's voice (approved by the owner on 2026-12-24).
- `make_clips.py` makes and checks every word and sentence on a PC with an NVIDIA graphics card. Read the top of the file.
- `ref/`: the two speakers the voices copy. Anonymous Mozilla Common Voice speakers, CC0. Do not try to find out who they are.
- Single sounds and letter names have keys that start with `~` in `data/v2/voices.json`. `--pack` keeps them.
- A clip that failed the check is not packed: the app then uses the device's own voice for it.

Only the clips that are still missing (new takes, the rest is kept): put `0 300 --missing --takes 14` in `run.txt` on the branch `two-voices` and push. Then bring `data/voice`, `data/v2/voices.json` from `two-voices-clips`.

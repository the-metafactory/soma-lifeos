---
name: audio-editor
description: "Clean a spoken-word recording: transcribe it, cut filler words, false starts and dead air at word boundaries, with optional Cleanvoice polish. Use for podcast or voice-over cleanup; not for music, mixing or video editing."
---

# Audio editor

## Ideal result

A cleaned recording of the same speech with filler words, false starts and dead air cut at word boundaries with short crossfades, breaths attenuated rather than removed, and rhetorical repetition kept. The original file is never overwritten.

## Tools

Run from this skill's directory. Each tool prints its usage with no argument; `Pipeline.ts` also takes `--help`.

```sh
bun Tools/Pipeline.ts <audio-file> [--polish] [--aggressive] [--preview] [--output <path>]
```

- `--preview` writes the transcript and the proposed edit list and changes no audio.
- `--aggressive` tightens the filler and pause thresholds.
- `--polish` adds the Cleanvoice cloud pass (mouth sounds, remaining fillers, loudness). It needs `CLEANVOICE_API_KEY`.
- Default output is `<name>_edited.<ext>` beside the input, with `<name>.transcript.json` and `<name>.edits.json`. An existing transcript is reused.
- Long files take several minutes to transcribe; allow ten.

The stages run alone when a step needs debugging:

```sh
bun Tools/Transcribe.ts <audio-file> [--output <path>]
bun Tools/Analyze.ts <transcript.json> [--output <path>] [--aggressive]
bun Tools/Edit.ts <audio-file> <edits.json> [--output <path>]
bun Tools/Polish.ts <audio-file> [--output <path>]
```

`Analyze.ts` labels each segment KEEP, CUT_FILLER, CUT_FALSE_START, CUT_EDIT_MARKER, CUT_STUTTER or CUT_DEAD_AIR. It needs `ANTHROPIC_API_KEY`.

## Guards

- If several files match the request, ask which one to clean.
- Never pass `--output` the path of the input file.
- `--polish` uploads the audio to a third-party service. Run it only when the principal asked for a polish or a final pass.
- Show the edit list from `--preview` and ask before applying when the principal asked to see the edits first.

## Facts and gotchas

- `Transcribe.ts` uses `insanely-fast-whisper` and falls back to `whisper`. `Edit.ts` and `Polish.ts` need `ffmpeg` and `ffprobe`.
- `Analyze.ts` and `Polish.ts` read their keys from the environment, then from a `.env` file in the directory named by `PAI_CONFIG_DIR`, or in `.config/PAI` under the home directory.
- Edits use 40 ms crossfades, fill gaps with extracted room tone and attenuate breaths to half volume.
- Supported formats are MP3, WAV, FLAC and M4A.

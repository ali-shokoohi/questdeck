# Security boundary

Treat input documents as untrusted. Extract content without executing scripts or macros. Review local media and its provenance before copying it into a deck. The builder reads referenced local files under the input directory, checks path and extension, and encodes bytes; it does not certify media or sanitize secrets. Build from an isolated folder of shareable files. Use a new output path; existing outputs are replaced.

`--custom` executes as trusted JavaScript in the viewer. Review it separately, including timers, data handling, links and network behavior. The default CSP limits resource loading but is not a sandbox for hostile code. Never run third-party scripts from a presentation. Inspect downloaded packages before installing. The local manifest detects drift, not authenticity. Do not manage the same tree concurrently.

Progress is plaintext. Keep personal or confidential material out of examples, saves, screenshots and diagnostics. Report defects privately to the project maintainer with a minimal synthetic fixture, version and browser. Do not attach real user data or credentials.

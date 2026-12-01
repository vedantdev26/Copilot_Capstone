---
applyTo: "**"
---
# Security rules

- Never commit secrets, tokens or credentials; use environment variables or a secret manager.
- Validate and sanitize all external input; use parameterized queries and output encoding.
- Apply least privilege for authentication, authorization and tool access.
- Do not log sensitive data. Pin and review third-party dependencies; avoid known-vulnerable versions.
- Report security findings with severity in the code review; never hide them.

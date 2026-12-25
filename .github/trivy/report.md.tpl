{{- $critical := 0 -}}
{{- $high := 0 -}}
{{- $vulnCount := 0 -}}
{{- $secretCount := 0 -}}
{{- $misconfCount := 0 -}}
{{- range . -}}
  {{- range .Vulnerabilities -}}
    {{- if eq .Severity "CRITICAL" -}}{{- $critical = add $critical 1 -}}{{- end -}}
    {{- if eq .Severity "HIGH" -}}{{- $high = add $high 1 -}}{{- end -}}
    {{- $vulnCount = add $vulnCount 1 -}}
  {{- end -}}
  {{- range .Secrets -}}
    {{- if eq .Severity "CRITICAL" -}}{{- $critical = add $critical 1 -}}{{- end -}}
    {{- if eq .Severity "HIGH" -}}{{- $high = add $high 1 -}}{{- end -}}
    {{- $secretCount = add $secretCount 1 -}}
  {{- end -}}
  {{- range .Misconfigurations -}}
    {{- if eq .Severity "CRITICAL" -}}{{- $critical = add $critical 1 -}}{{- end -}}
    {{- if eq .Severity "HIGH" -}}{{- $high = add $high 1 -}}{{- end -}}
    {{- $misconfCount = add $misconfCount 1 -}}
  {{- end -}}
{{- end -}}
{{- $total := add $critical $high -}}
<!-- trivy-findings: {{ $total }} -->
## Trivy Security Scan Report

**Scanners:** `vuln`, `secret`, `misconfig`
**Severities:** `HIGH`, `CRITICAL`
**Summary:** {{ $critical }} CRITICAL · {{ $high }} HIGH ({{ $vulnCount }} vulnerabilities, {{ $secretCount }} secrets, {{ $misconfCount }} misconfigurations)
{{ if eq $total 0 }}
✅ No HIGH or CRITICAL findings were found.
{{- else }}

### Vulnerabilities ({{ $vulnCount }})
{{ if eq $vulnCount 0 -}}
_No HIGH or CRITICAL vulnerabilities found._
{{- else }}

| Target | Package | Installed | Vulnerability | Severity | Fixed in | Title |
| --- | --- | --- | --- | --- | --- | --- |
{{- range . }}
{{- $target := .Target }}
{{- range .Vulnerabilities }}
| {{ $target | replace "|" "\\|" }} | `{{ .PkgName }}` | `{{ .InstalledVersion }}` | `{{ .VulnerabilityID }}` | {{ .Severity }} | {{ if .FixedVersion }}`{{ .FixedVersion }}`{{ else }}—{{ end }} | {{ .Title | replace "|" "\\|" | replace "\n" " " }} |
{{- end }}
{{- end }}
{{- end }}

### Secrets ({{ $secretCount }})
{{ if eq $secretCount 0 -}}
_No HIGH or CRITICAL secrets found._
{{- else }}

> Secret values are intentionally omitted from this report.

| File | Line(s) | Rule | Category | Severity | Title |
| --- | --- | --- | --- | --- | --- |
{{- range . }}
{{- $target := .Target }}
{{- range .Secrets }}
| {{ $target | replace "|" "\\|" }} | {{ .StartLine }}{{ if lt .StartLine .EndLine }}–{{ .EndLine }}{{ end }} | `{{ .RuleID }}` | {{ .Category }} | {{ .Severity }} | {{ .Title | replace "|" "\\|" | replace "\n" " " }} |
{{- end }}
{{- end }}
{{- end }}

### Misconfigurations ({{ $misconfCount }})
{{ if eq $misconfCount 0 -}}
_No HIGH or CRITICAL misconfigurations found._
{{- else }}

| Target | ID | Severity | Title | Message |
| --- | --- | --- | --- | --- |
{{- range . }}
{{- $target := .Target }}
{{- range .Misconfigurations }}
| {{ $target | replace "|" "\\|" }} | `{{ .ID }}` | {{ .Severity }} | {{ .Title | replace "|" "\\|" | replace "\n" " " }} | {{ .Message | replace "|" "\\|" | replace "\n" " " }} |
{{- end }}
{{- end }}
{{- end }}
{{- end }}

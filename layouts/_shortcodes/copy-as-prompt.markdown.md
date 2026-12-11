{{- with .Get "description" -}}
{{ . }}

```text
{{ with $.Get "instruction" -}}
{{ . }}

{{ end -}}
{{ strings.TrimSpace $.Inner }}
```
{{- else -}}
{{ .Inner }}
{{- end -}}

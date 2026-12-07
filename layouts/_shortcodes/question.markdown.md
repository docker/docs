{{- $question := partial "schema/question.html" . -}}
{{ printf "\n\n## %s {#%s}\n\n%s\n\n" $question.title $question.id .Inner }}

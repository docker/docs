{{- $question := partial "schema/question.html" . -}}
{{ printf "\n\n%s\n\n%s\n\n" $question.heading .Inner }}

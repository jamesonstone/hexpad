#!/usr/bin/env bash
set -euo pipefail

target=$(git rev-parse --verify "$1^{commit}")
main_ref=$2
stable_tag='^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$'
tags=$(git tag --list 'v*' --merged "$main_ref" --sort=-version:refname)
base_tag=

while IFS= read -r tag; do
    [[ "$tag" =~ $stable_tag ]] || continue
    if [[ "$(git rev-parse "refs/tags/$tag^{commit}")" == "$target" ]]; then
        # A rerun may need to finish publishing an already-created tag.
        printf 'eligible=true\n'
        exit 0
    fi
    [[ -n "$base_tag" ]] || base_tag=$tag
done <<< "$tags"

range=$target
if [[ -n "$base_tag" ]]; then
    if ! git merge-base --is-ancestor "$base_tag" "$target"; then
        printf 'A newer release already includes or supersedes this commit.\n' >&2
        exit 0
    fi
    range="$base_tag..$target"
fi

subjects=$(git log --format=%s "$range")
bodies=$(git log --format=%b "$range")
if grep -Eiq '^((feat|fix|hotfix)(\([^)]*\))!?|[a-z]+(\([^)]*\))?!):[[:space:]]' <<< "$subjects" ||
    grep -Eq '^BREAKING[ -]CHANGE:' <<< "$bodies"; then
    printf 'eligible=true\n'
fi

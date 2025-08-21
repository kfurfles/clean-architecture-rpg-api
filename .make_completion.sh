#!/bin/bash
# =============================================================================
# 🚀 API RPG - Make Completion Script
# =============================================================================

# To enable bash completion for make targets, add this to your ~/.bashrc or ~/.zshrc:
# source /path/to/api-rpg/.make_completion.sh

_make_completion() {
    local cur prev opts
    COMPREPLY=()
    cur="${COMP_WORDS[COMP_CWORD]}"
    prev="${COMP_WORDS[COMP_CWORD-1]}"
    
    # Extract targets from Makefile
    opts=$(make -qp 2>/dev/null | awk -F':' '/^[a-zA-Z0-9][^$#\/\t=]*:([^=]|$)/ {split($1,A,/ /);for(i in A)print A[i]}' | sort -u)
    
    COMPREPLY=( $(compgen -W "${opts}" -- ${cur}) )
    return 0
}

complete -F _make_completion make

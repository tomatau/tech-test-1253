#!/bin/bash

# why?

if ! command -v bun &> /dev/null
then
    echo "bun could not be found. Please install it."
    echo "For example: `curl -fsSL https://bun.sh/install | bash`"
    exit 1
fi

bun run dev

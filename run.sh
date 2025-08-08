#!/bin/bash

if ! command -v bun &> /dev/null
then
    echo "bun could not be found. Please install it."
    echo "For example: `curl -fsSL https://bun.sh/install | bash`"
    exit 1
fi

if bun run build; then
  echo "Build successful, starting preview..."
  bun run preview
else
  echo "Build failed, please check the errors above."
  exit 1
fi

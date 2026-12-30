#!/bin/bash
set -euo pipefail

# Configuration
SERVER_HOST="nuxtusers_balarama"
# The deploy user is jailed (chroot) to the site folder, so these paths start at the site root, not at /var/www
REMOTE_DOCS_PATH="/web/"
# The deploy user can write only inside its own site folders: keep backups in private/, which is not served
REMOTE_BACKUP_PATH="/private"
LOCAL_BUILD_PATH="docs/.vitepress/dist"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🚀 Starting documentation deployment...${NC}"

# Check if build directory exists
if [ ! -d "$LOCAL_BUILD_PATH" ]; then
    echo -e "${RED}❌ Build directory not found: $LOCAL_BUILD_PATH${NC}"
    echo -e "${YELLOW}💡 Make sure to run 'npm run docs:build' first${NC}"
    exit 1
fi

# Back up the current docs and empty the docs directory
echo -e "${YELLOW}📤 Preparing $SERVER_HOST...${NC}"
ssh "$SERVER_HOST" bash -euo pipefail << EOF
    if [ -d "$REMOTE_DOCS_PATH" ]; then
        echo "📋 Creating backup of current documentation..."
        cp -r "$REMOTE_DOCS_PATH" "$REMOTE_BACKUP_PATH/docs-backup-\$(date +%Y%m%d-%H%M%S)"
    fi
    mkdir -p "$REMOTE_DOCS_PATH"
    rm -rf "${REMOTE_DOCS_PATH:?}"/*
    echo "✅ Ready for new files"
EOF

# Stream the build straight into the docs directory: no archive in a shared /tmp,
# and pipefail stops the script when either side fails
echo -e "${YELLOW}📦 Uploading and extracting documentation...${NC}"
tar -czf - -C "$LOCAL_BUILD_PATH" . | ssh "$SERVER_HOST" "tar -xzf - -C '$REMOTE_DOCS_PATH' && chmod -R 755 '$REMOTE_DOCS_PATH'"

echo -e "${GREEN}✅ Documentation deployment completed!${NC}"
echo -e "${YELLOW}📁 Location: $REMOTE_DOCS_PATH${NC}"

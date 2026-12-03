#!/usr/bin/env bash
set -e

# Create required directories
mkdir -p .storyline resource

# 1. Download models.zip to .storyline/ and extract it (keep original directory name)
wget "https://image-url-2-feature-1251524319.cos.ap-shanghai.myqcloud.com/openstoryline/models.zip" \
  -O .storyline/models.zip

unzip -o .storyline/models.zip -d .storyline/models/

# Remove the original archive
rm .storyline/models.zip


# 2. Download resource.zip to .storyline/ and extract it into ./resource
wget "https://image-url-2-feature-1251524319.cos.ap-shanghai.myqcloud.com/openstoryline/resource.zip" \
  -O .storyline/resource.zip

unzip -o .storyline/resource.zip -d resource

# Remove the original archive
rm .storyline/resource.zip

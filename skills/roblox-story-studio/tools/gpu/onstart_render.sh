#!/bin/bash
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq && apt-get install -y -qq curl unzip ca-certificates ffmpeg python3 python3-numpy python3-scipy python3-pil libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2 libpango-1.0-0 libcairo2 libegl1 libgles2 libvulkan1 libglvnd0 fonts-liberation > /var/log/setup_apt.log 2>&1
curl -fsSL https://deb.nodesource.com/setup_20.x | bash - > /var/log/setup_node.log 2>&1 && apt-get install -y -qq nodejs >> /var/log/setup_node.log 2>&1
mkdir -p /root/chrome && cd /root/chrome && curl -fsSL -o c.zip https://storage.googleapis.com/chrome-for-testing-public/159.0.8154.59/linux64/chrome-linux64.zip && mkdir -p chrome/linux-159.0.8154.59 && unzip -q -o c.zip -d chrome/linux-159.0.8154.59 && rm c.zip
touch /root/setup_done

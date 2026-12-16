#!/bin/bash
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq && apt-get install -y -qq curl unzip ca-certificates ffmpeg python3 python3-numpy python3-scipy python3-pil libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2 libpango-1.0-0 libcairo2 libegl1 libgles2 libvulkan1 libglvnd0 fonts-liberation > /var/log/setup_apt.log 2>&1
curl -fsSL https://deb.nodesource.com/setup_20.x | bash - > /var/log/setup_node.log 2>&1 && apt-get install -y -qq nodejs >> /var/log/setup_node.log 2>&1
mkdir -p /root/chrome && cd /root/chrome && curl -fsSL -o c.zip https://storage.googleapis.com/chrome-for-testing-public/159.0.8154.59/linux64/chrome-linux64.zip && mkdir -p chrome/linux-159.0.8154.59 && unzip -q -o c.zip -d chrome/linux-159.0.8154.59 && rm c.zip
touch /root/setup_done
( 
# Blender 4.2 for optional Cycles plate renders and headless GLB set builds (mirror: download.blender.org returns 403)
apt-get install -y -qq libxxf86vm1 libxi6 libxrender1 libsm6 libice6 libxkbcommon0 libgl1 xz-utils > /var/log/setup_blender_apt.log 2>&1
mkdir -p /root/blender && cd /root/blender && curl -fsSL -o b.tar.xz https://mirrors.ocf.berkeley.edu/blender/release/Blender4.2/blender-4.2.3-linux-x64.tar.xz && tar xf b.tar.xz && rm b.tar.xz && ln -sf /root/blender/blender-4.2.3-linux-x64/blender /usr/local/bin/blender > /var/log/setup_blender.log 2>&1
cd /root
mkdir -p /root/roblx
) > /var/log/blender_bg.log 2>&1 &

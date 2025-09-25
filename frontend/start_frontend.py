#!/usr/bin/env python3
"""
前端启动脚本
启动React开发服务器
"""

import os
import sys
import subprocess
import platform

def check_node():
    """检查Node.js是否安装"""
    try:
        result = subprocess.run(['node', '--version'], capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✓ Node.js版本: {result.stdout.strip()}")
            return True
    except FileNotFoundError:
        pass
    
    print("❌ 未找到Node.js，请先安装Node.js")
    print("下载地址: https://nodejs.org/")
    return False

def check_npm():
    """检查npm是否可用"""
    try:
        result = subprocess.run(['npm', '--version'], capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✓ npm版本: {result.stdout.strip()}")
            return True
    except FileNotFoundError:
        pass
    
    print("❌ 未找到npm")
    return False

def install_dependencies():
    """安装依赖"""
    print("📦 安装前端依赖...")
    try:
        subprocess.run(['npm', 'install'], check=True)
        print("✓ 依赖安装完成")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ 依赖安装失败: {e}")
        return False

def start_dev_server():
    """启动开发服务器"""
    print("🚀 启动前端开发服务器...")
    try:
        # 设置环境变量
        env = os.environ.copy()
        env['BROWSER'] = 'none'  # 不自动打开浏览器
        
        subprocess.run(['npm', 'start'], env=env)
    except KeyboardInterrupt:
        print("\n👋 前端服务器已停止")
    except subprocess.CalledProcessError as e:
        print(f"❌ 启动失败: {e}")

def main():
    print("🎭 AI角色扮演语音聊天机器人 - 前端启动器")
    print("=" * 50)
    
    # 切换到前端目录
    frontend_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(frontend_dir)
    print(f"📁 工作目录: {frontend_dir}")
    
    # 检查环境
    if not check_node() or not check_npm():
        sys.exit(1)
    
    # 检查package.json是否存在
    if not os.path.exists('package.json'):
        print("❌ 未找到package.json文件")
        sys.exit(1)
    
    # 检查node_modules是否存在
    if not os.path.exists('node_modules'):
        print("📦 未找到node_modules，开始安装依赖...")
        if not install_dependencies():
            sys.exit(1)
    
    print("\n🌐 前端将在以下地址启动:")
    print("   http://localhost:3000")
    print("\n💡 提示:")
    print("   - 确保后端服务已启动 (python backend/start_server.py)")
    print("   - 使用 Ctrl+C 停止服务器")
    print("   - 修改代码后页面会自动刷新")
    print("\n" + "=" * 50)
    
    # 启动开发服务器
    start_dev_server()

if __name__ == "__main__":
    main()
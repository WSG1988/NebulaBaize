' _launch_restart_8099_hidden.vbs
' 杀 8099 重启：用 WScript.Shell.Run 以 SW_HIDE 隐藏方式拉起同目录的 _restart_8099.ps1，不等待。
'
' 根因（2026-12-20 主人反馈）：此前用 schtasks /tr 直接 "powershell.exe -File ...ps1" 触发，Task
' Scheduler 在交互式会话里启动【控制台子系统】程序会弹一个可见 console 窗；ps1 又把所有输出 Out-File
' 进报告文件、console 一行都不打 -> 窗【全黑无内容】；ps1 要 sleep 22s 才退出 -> 窗【几十秒后关闭】。
'
' 修复：本 vbs 由 wscript（GUI 子系统、自身无窗）拉起，sh.Run 第二参 0 = SW_HIDE 把 powershell 的
' console 也隐藏，三参 false = 不等待（fire-and-forget）-> 全程无任何可见窗。ps1 自身 self-suicide
' guard 不变（链路仍独立于网关进程树：TaskSvc 起 wscript 起 powershell，祖先链里没有 8099 的 PID）。
'
' 便携：ps1 路径由 vbs 自身位置推导（不硬编码绝对路径），整目录迁移不断链。
Option Explicit
Dim fso, sh, dir, cmd
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
dir = fso.GetParentFolderName(fso.GetAbsolutePathName(WScript.ScriptFullName))
cmd = Chr(34) & "C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe" & Chr(34) & _
      " -NoProfile -ExecutionPolicy Bypass -File " & Chr(34) & dir & "\_restart_8099.ps1" & Chr(34)
' 0 = SW_HIDE (隐藏窗口), false = 不等待完成（fire-and-forget）
sh.Run cmd, 0, false

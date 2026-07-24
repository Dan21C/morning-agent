@echo off
:: registrar-tarea-windows.bat
:: Ejecuta este archivo UNA SOLA VEZ como administrador para registrar
:: el resumen matutino en el Programador de tareas de Windows.
::
:: La tarea se llama "Resumen Matutino - Audio y Vista"
:: Corre de lunes a viernes a las 8:10 AM (10 min despues de que
:: Claude genera el HTML a las 8:00 AM).

set "BAT=%~dp0resumen-matutino.bat"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$trigger = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday,Tuesday,Wednesday,Thursday,Friday -At '08:10AM';" ^
  "$action  = New-ScheduledTaskAction -Execute 'cmd.exe' -Argument '/c \"\"%~dp0resumen-matutino.bat\"\"';" ^
  "$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit (New-TimeSpan -Minutes 5) -StartWhenAvailable;" ^
  "Register-ScheduledTask -TaskName 'Resumen Matutino - Audio y Vista' -Trigger $trigger -Action $action -Settings $settings -RunLevel Highest -Force | Out-Null;" ^
  "Write-Host ''"

echo.
echo  Tarea registrada: "Resumen Matutino - Audio y Vista"
echo  Horario: lunes a viernes a las 8:10 AM
echo.
echo  Puedes verla en: Programador de tareas ^> Biblioteca
echo.
pause

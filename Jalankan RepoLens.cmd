@echo off
cd /d "%~dp0backend"
echo Buka http://127.0.0.1:8174 di browser. Tekan Ctrl+C untuk berhenti.
php artisan serve --host=127.0.0.1 --port=8174
pause
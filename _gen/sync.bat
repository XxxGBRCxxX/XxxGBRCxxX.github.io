@echo off
chcp 65001 >nul
setlocal
set ROOT=D:\DeepSeek Works
cd /d "%ROOT%"
set NODE=C:\Users\xxxgb\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe
set SITE_DST=%ROOT%\_work\github-stage\XxxGBRCxxX.github.io

echo [1/5] reconcile dist/ -> _work\site_meta\*.json (size + sha256 + date)
"%NODE%" site\_gen\sync_dist.js
if errorlevel 1 goto err

echo [2/5] merge  _work\site_meta\*.json  -^>  site\_gen\projects.json
"%NODE%" site\_gen\merge.js
if errorlevel 1 goto err

copy /Y "%ROOT%\tools\10-haut-search\lib\rank.js" "%ROOT%\site\assets\rank.js" >nul
copy /Y "%ROOT%\tools\10-haut-search\data\docs.json" "%ROOT%\site\data\hs\docs.json" >nul
copy /Y "%ROOT%\tools\10-haut-search\data\meta.json" "%ROOT%\site\data\hs\meta.json" >nul
echo [3/5] build  index.html + 14 detail pages (rank/docs synced)
"%NODE%" site\_gen\build.js
if errorlevel 1 goto err

echo [4/5] regenerate per-repo README (copies screenshots)
"%NODE%" _work\gen_readme.js
if errorlevel 1 goto err
"%NODE%" _work\gen_readme_itest.js
if errorlevel 1 goto err

echo [5/5] sync to home repo _work\github-stage\XxxGBRCxxX.github.io
if not exist "%SITE_DST%" (
  echo    ! home repo missing, skip copy
  goto done
)
if exist "%SITE_DST%\assets" rmdir /S /Q "%SITE_DST%\assets"
if exist "%SITE_DST%\p" rmdir /S /Q "%SITE_DST%\p"
xcopy /E /I /Y /Q site\assets "%SITE_DST%\assets" >nul
xcopy /E /I /Y /Q site\p "%SITE_DST%\p" >nul
copy /Y site\index.html "%SITE_DST%\index.html" >nul
copy /Y site\recommend.html "%SITE_DST%\recommend.html" >nul
copy /Y site\software.html "%SITE_DST%\software.html" >nul
copy /Y site\sites.html "%SITE_DST%\sites.html" >nul
if exist "%SITE_DST%\data" rmdir /S /Q "%SITE_DST%\data"
xcopy /E /I /Y /Q site\data "%SITE_DST%\data" >nul
rem 静态检索页 /hs 与题库本体 /tiku：这两块不跟 build 走，得单独搬，否则线上停在上一版
if not exist "%SITE_DST%\hs" mkdir "%SITE_DST%\hs"
xcopy /E /I /Y /Q site\hs "%SITE_DST%\hs" >nul
if not exist "%SITE_DST%\tiku" mkdir "%SITE_DST%\tiku"
xcopy /E /I /Y /Q "%ROOT%\projects\11-tiku\app" "%SITE_DST%\tiku" >nul
xcopy /E /I /Y /Q "%ROOT%\projects\11-tiku\banks" "%SITE_DST%\tiku\banks" >nul

:done
echo.
echo === site rebuilt ===
echo next:
echo   cd /d "%SITE_DST%"  ^&^& git add -A ^&^& git commit -m "sync site" ^&^& git push
echo   for repos with README changes: cd _work\github-stage\{repo} then commit ^&^& push
echo live: https://XxxGBRCxxX.github.io/
exit /b 0

:err
echo.
echo !!! step failed, aborted (see error above)
exit /b 1

@echo off
setlocal
pushd "%~dp0backend" || exit /b 1

if not exist ".venv\Scripts\python.exe" (
    echo Creating backend virtual environment...
    python -m venv .venv
    if errorlevel 1 goto :failed
)

".venv\Scripts\python.exe" -c "import fastapi, uvicorn, multipart, PIL, numpy, skimage, sklearn, joblib" >nul 2>&1
if errorlevel 1 (
    echo Installing backend requirements...
    ".venv\Scripts\python.exe" -m pip install -r requirements.txt
    if errorlevel 1 goto :failed
)

if not exist "models\pneumonia_svm.joblib" (
    echo Training the HOG and SVM classifier from the images folder...
    ".venv\Scripts\python.exe" -m app.train
    if errorlevel 1 goto :failed
)

echo Starting the pneumonia classification API at http://localhost:8000
".venv\Scripts\python.exe" -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
set "EXIT_CODE=%ERRORLEVEL%"
popd
exit /b %EXIT_CODE%

:failed
set "EXIT_CODE=%ERRORLEVEL%"
popd
exit /b %EXIT_CODE%

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from Backend.services import get_localidad_data_path, get_paraderos_data_path

app = FastAPI(title="API Proyecto SITP Bosa")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "API Proyecto SITP Bosa is running"}

@app.get("/api/localidad")
def get_localidad():
    """Endpoint que devuelve los límites de Bosa."""
    file_path = get_localidad_data_path()
    if file_path:
        return FileResponse(file_path, media_type="application/geo+json")
    return {"error": "Dataset not found"}

@app.get("/api/paraderos")
def get_paraderos():
    """Endpoint que devuelve los paraderos en Bosa."""
    file_path = get_paraderos_data_path()
    if file_path:
        return FileResponse(file_path, media_type="application/geo+json")
    return {"error": "Dataset not found"}

import os

# Determinamos la ruta de la carpeta Data desde este archivo
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "Data")

def get_localidad_data_path():
    """Retorna la ruta al archivo GeoJSON de la localidad si existe."""
    path = os.path.join(DATA_DIR, "localidad.geojson")
    return path if os.path.exists(path) else None

def get_paraderos_data_path():
    """Retorna la ruta al archivo GeoJSON de los paraderos si existe."""
    path = os.path.join(DATA_DIR, "paraderos.geojson")
    return path if os.path.exists(path) else None

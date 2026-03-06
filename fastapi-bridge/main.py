#!/usr/bin/env python3
"""
DaharBrowser - FastAPI Backend Bridge
Local backend server for geotechnical engineering operations
"""

import os
import json
import sqlite3
from datetime import datetime
from typing import List, Optional, Dict, Any
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Query, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
import uvicorn

# ============================================
# DATA MODELS
# ============================================

class Project(BaseModel):
    id: Optional[str] = None
    name: str
    description: Optional[str] = ""
    author: str = ""
    created_at: Optional[str] = None
    updated_at: Optional[str] = None
    coordinates: Optional[Dict[str, float]] = None
    soil_layers: Optional[List[Dict[str, Any]]] = []

class SoilLayer(BaseModel):
    layer_id: str
    depth_from: float
    depth_to: float
    soil_type: str
    unit_weight: float  # kN/m³
    cohesion: Optional[float] = None  # kPa
    friction_angle: Optional[float] = None  # degrees
    spt_n: Optional[int] = None

class CalculationRequest(BaseModel):
    project_id: str
    calc_type: str  # settlement, bearing, slope, pile
    params: Dict[str, Any]

class CalculationResult(BaseModel):
    id: str
    project_id: str
    calc_type: str
    result: Dict[str, Any]
    timestamp: str

class UnitConversionRequest(BaseModel):
    value: float
    from_unit: str
    to_unit: str
    category: str  # force, pressure, unit_weight, length

class TerraIDQuery(BaseModel):
    query: str
    category: Optional[str] = None
    region: Optional[str] = None

# ============================================
# DATABASE SETUP
# ============================================

DATABASE_PATH = os.path.expanduser("~/.dahar/dahar_browser.db")

def init_database():
    """Initialize SQLite database with required tables"""
    os.makedirs(os.path.dirname(DATABASE_PATH), exist_ok=True)
    
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    
    # Projects table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS projects (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            author TEXT,
            created_at TEXT,
            updated_at TEXT,
            coordinates TEXT,
            soil_layers TEXT
        )
    """)
    
    # Calculations table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS calculations (
            id TEXT PRIMARY KEY,
            project_id TEXT,
            calc_type TEXT,
            result TEXT,
            timestamp TEXT,
            FOREIGN KEY (project_id) REFERENCES projects (id)
        )
    """)
    
    # Cache table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS cache (
            key TEXT PRIMARY KEY,
            value TEXT,
            expires_at TEXT
        )
    """)
    
    conn.commit()
    conn.close()
    print(f"Database initialized at: {DATABASE_PATH}")

# ============================================
# FASTAPI APP
# ============================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler"""
    # Startup
    init_database()
    print("DaharBrowser FastAPI Bridge started")
    yield
    # Shutdown
    print("DaharBrowser FastAPI Bridge stopped")

app = FastAPI(
    title="DaharBrowser API",
    description="Backend API for DaharBrowser geotechnical engineering tools",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict to localhost
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================
# HEALTH CHECK
# ============================================

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "version": "1.0.0"
    }

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "name": "DaharBrowser API",
        "version": "1.0.0",
        "docs": "/docs",
        "redoc": "/redoc"
    }

# ============================================
# PROJECT ENDPOINTS
# ============================================

@app.get("/api/v1/projects", response_model=List[Project])
async def list_projects(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """List all projects"""
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    
    cursor.execute(
        "SELECT * FROM projects ORDER BY created_at DESC LIMIT ? OFFSET ?",
        (limit, skip)
    )
    rows = cursor.fetchall()
    conn.close()
    
    projects = []
    for row in rows:
        project = {
            "id": row[0],
            "name": row[1],
            "description": row[2],
            "author": row[3],
            "created_at": row[4],
            "updated_at": row[5],
            "coordinates": json.loads(row[6]) if row[6] else None,
            "soil_layers": json.loads(row[7]) if row[7] else [],
        }
        projects.append(project)
    
    return projects

@app.post("/api/v1/projects", response_model=Project)
async def create_project(project: Project):
    """Create a new project"""
    project_id = f"proj_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
    now = datetime.now().isoformat()
    
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    
    cursor.execute("""
        INSERT INTO projects (id, name, description, author, created_at, updated_at, coordinates, soil_layers)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        project_id,
        project.name,
        project.description,
        project.author,
        now,
        now,
        json.dumps(project.coordinates) if project.coordinates else None,
        json.dumps(project.soil_layers) if project.soil_layers else "[]"
    ))
    
    conn.commit()
    conn.close()
    
    return {
        **project.dict(),
        "id": project_id,
        "created_at": now,
        "updated_at": now
    }

@app.get("/api/v1/projects/{project_id}", response_model=Project)
async def get_project(project_id: str):
    """Get a specific project"""
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM projects WHERE id = ?", (project_id,))
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return {
        "id": row[0],
        "name": row[1],
        "description": row[2],
        "author": row[3],
        "created_at": row[4],
        "updated_at": row[5],
        "coordinates": json.loads(row[6]) if row[6] else None,
        "soil_layers": json.loads(row[7]) if row[7] else [],
    }

@app.put("/api/v1/projects/{project_id}", response_model=Project)
async def update_project(project_id: str, project: Project):
    """Update a project"""
    now = datetime.now().isoformat()
    
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    
    cursor.execute("""
        UPDATE projects 
        SET name = ?, description = ?, author = ?, updated_at = ?, coordinates = ?, soil_layers = ?
        WHERE id = ?
    """, (
        project.name,
        project.description,
        project.author,
        now,
        json.dumps(project.coordinates) if project.coordinates else None,
        json.dumps(project.soil_layers) if project.soil_layers else "[]",
        project_id
    ))
    
    if cursor.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Project not found")
    
    conn.commit()
    conn.close()
    
    return {**project.dict(), "id": project_id, "updated_at": now}

@app.delete("/api/v1/projects/{project_id}")
async def delete_project(project_id: str):
    """Delete a project"""
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    
    cursor.execute("DELETE FROM projects WHERE id = ?", (project_id,))
    
    if cursor.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Project not found")
    
    conn.commit()
    conn.close()
    
    return {"message": "Project deleted successfully"}

# ============================================
# CALCULATION ENDPOINTS
# ============================================

@app.post("/api/v1/calculate")
async def run_calculation(request: CalculationRequest):
    """Run a geotechnical calculation"""
    calc_id = f"calc_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
    
    # Mock calculation results
    result = {
        "settlement": {
            "total_settlement_mm": 45.2,
            "differential_settlement_mm": 12.5,
            "settlement_ratio": 0.003,
        },
        "bearing": {
            "ultimate_capacity_kpa": 850,
            "allowable_capacity_kpa": 283,
            "safety_factor": 3.0,
        },
        "pile": {
            "skin_friction_kn": 3250,
            "end_bearing_kn": 2850,
            "ultimate_capacity_kn": 6100,
        }
    }
    
    calc_result = {
        "id": calc_id,
        "project_id": request.project_id,
        "calc_type": request.calc_type,
        "result": result.get(request.calc_type, {}),
        "timestamp": datetime.now().isoformat()
    }
    
    # Store in database
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO calculations (id, project_id, calc_type, result, timestamp)
        VALUES (?, ?, ?, ?, ?)
    """, (
        calc_id,
        request.project_id,
        request.calc_type,
        json.dumps(calc_result["result"]),
        calc_result["timestamp"]
    ))
    conn.commit()
    conn.close()
    
    return calc_result

@app.get("/api/v1/calculations/{project_id}")
async def get_project_calculations(project_id: str):
    """Get all calculations for a project"""
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    
    cursor.execute(
        "SELECT * FROM calculations WHERE project_id = ? ORDER BY timestamp DESC",
        (project_id,)
    )
    rows = cursor.fetchall()
    conn.close()
    
    calculations = []
    for row in rows:
        calculations.append({
            "id": row[0],
            "project_id": row[1],
            "calc_type": row[2],
            "result": json.loads(row[3]),
            "timestamp": row[4]
        })
    
    return calculations

# ============================================
# SOIL DATA ENDPOINTS
# ============================================

@app.get("/api/v1/soil-data")
async def get_soil_data(
    region: Optional[str] = None,
    soil_type: Optional[str] = None
):
    """Get soil data from TerraID database"""
    # Mock soil data
    soil_data = [
        {
            "id": "soil_001",
            "region": "DKI Jakarta",
            "location": {"lat": -6.2088, "lng": 106.8456},
            "soil_type": "Clay",
            "properties": {
                "unit_weight": 18.5,
                "cohesion": 25,
                "friction_angle": 0,
                "spt_n": 4
            }
        },
        {
            "id": "soil_002",
            "region": "Jawa Barat",
            "location": {"lat": -6.9147, "lng": 107.6098},
            "soil_type": "Sandy Clay",
            "properties": {
                "unit_weight": 19.2,
                "cohesion": 15,
                "friction_angle": 18,
                "spt_n": 8
            }
        }
    ]
    
    if region:
        soil_data = [s for s in soil_data if s["region"].lower() == region.lower()]
    if soil_type:
        soil_data = [s for s in soil_data if s["soil_type"].lower() == soil_type.lower()]
    
    return soil_data

# ============================================
# UNIT CONVERSION ENDPOINTS
# ============================================

@app.post("/api/v1/convert")
async def convert_units(request: UnitConversionRequest):
    """Convert engineering units"""
    
    # Conversion factors to base unit
    conversions = {
        "force": {
            "N": 1,
            "kN": 1000,
            "MN": 1000000,
            "kgf": 9.80665,
            "tonf": 9806.65,
            "lbf": 4.44822,
        },
        "pressure": {
            "Pa": 1,
            "kPa": 1000,
            "MPa": 1000000,
            "bar": 100000,
            "psi": 6894.76,
            "kg/cm2": 98066.5,
        },
        "unit_weight": {
            "kN/m3": 1,
            "N/m3": 0.001,
            "kg/m3": 0.00980665,
            "g/cm3": 9.80665,
            "lb/ft3": 0.157087,
        },
        "length": {
            "m": 1,
            "cm": 0.01,
            "mm": 0.001,
            "ft": 0.3048,
            "in": 0.0254,
        }
    }
    
    category_conversions = conversions.get(request.category, {})
    from_factor = category_conversions.get(request.from_unit, 1)
    to_factor = category_conversions.get(request.to_unit, 1)
    
    # Convert to base then to target
    base_value = request.value * from_factor
    result = base_value / to_factor
    
    return {
        "from_value": request.value,
        "from_unit": request.from_unit,
        "to_value": result,
        "to_unit": request.to_unit,
        "category": request.category,
        "formula": f"{request.value} {request.from_unit} = {result:.6f} {request.to_unit}"
    }

# ============================================
# TERRAID ENDPOINTS
# ============================================

@app.post("/api/v1/terraid/search")
async def search_terraid(query: TerraIDQuery):
    """Search TerraID database"""
    # Mock TerraID data
    records = [
        {
            "id": "terra-001",
            "name": "Jakarta Soil Database",
            "category": "soil_data",
            "region": "DKI Jakarta",
            "data": {"samples": 1250, "last_updated": "2024-01-15"}
        },
        {
            "id": "terra-002",
            "name": "Bandung Geotechnical Survey",
            "category": "geotechnical",
            "region": "Jawa Barat",
            "data": {"boreholes": 89, "depth_max": "45m"}
        }
    ]
    
    # Filter by query
    filtered = [r for r in records if query.query.lower() in r["name"].lower()]
    
    if query.category:
        filtered = [r for r in filtered if r["category"] == query.category]
    if query.region:
        filtered = [r for r in filtered if query.region.lower() in r["region"].lower()]
    
    return filtered

@app.get("/api/v1/terraid/categories")
async def get_terraid_categories():
    """Get TerraID categories"""
    return [
        {"id": "soil_data", "name": "Soil Data"},
        {"id": "geotechnical", "name": "Geotechnical"},
        {"id": "foundation", "name": "Foundation"},
        {"id": "seismic", "name": "Seismic Data"},
        {"id": "hydrology", "name": "Hydrology"},
    ]

# ============================================
# CACHE ENDPOINTS
# ============================================

@app.post("/api/v1/cache/{key}")
async def set_cache(key: str, value: Dict[str, Any], ttl: Optional[int] = None):
    """Set cache value"""
    expires_at = None
    if ttl:
        from datetime import timedelta
        expires_at = (datetime.now() + timedelta(seconds=ttl)).isoformat()
    
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        INSERT OR REPLACE INTO cache (key, value, expires_at)
        VALUES (?, ?, ?)
    """, (key, json.dumps(value), expires_at))
    conn.commit()
    conn.close()
    
    return {"message": "Cache set successfully"}

@app.get("/api/v1/cache/{key}")
async def get_cache(key: str):
    """Get cache value"""
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT value, expires_at FROM cache WHERE key = ?", (key,))
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(status_code=404, detail="Cache key not found")
    
    # Check expiration
    if row[1]:
        expires = datetime.fromisoformat(row[1])
        if datetime.now() > expires:
            raise HTTPException(status_code=404, detail="Cache expired")
    
    return json.loads(row[0])

# ============================================
# MAIN
# ============================================

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
        log_level="info"
    )

// DaharBrowser - Main Rust Backend
// Specialized Browser Shell for Civil Engineering Software Development

#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]

use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;
use tauri::{Manager, Window, WindowEvent, SystemTray, SystemTrayEvent, SystemTrayMenu, CustomMenuItem, WindowBuilder, WindowUrl, AppHandle};
use windows::Win32::UI::WindowsAndMessaging::{SetParent, SetWindowLongW, SetWindowPos, GWL_STYLE, WS_CHILD, WS_VISIBLE, WS_CLIPSIBLINGS, HWND_TOP, SWP_NOZORDER, SWP_SHOWWINDOW, SWP_FRAMECHANGED, SWP_NOACTIVATE};
use windows::Win32::Foundation::HWND;

// ============================================
// DATA STRUCTURES
// ============================================

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ProjectMetadata {
    pub filename: String,
    pub path: String,
    pub size: u64,
    pub modified: String,
    pub created: String,
    pub file_type: String,
    pub content_preview: Option<String>,
    pub engineering_data: Option<EngineeringData>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct EngineeringData {
    pub project_name: Option<String>,
    pub author: Option<String>,
    pub software_version: Option<String>,
    pub coordinates: Option<Coordinates>,
    pub soil_layers: Option<Vec<SoilLayer>>,
    pub calculations: Option<Vec<Calculation>>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Coordinates {
    pub latitude: f64,
    pub longitude: f64,
    pub elevation: f64,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct SoilLayer {
    pub layer_id: String,
    pub depth_from: f64,
    pub depth_to: f64,
    pub soil_type: String,
    pub unit_weight: f64,
    pub cohesion: Option<f64>,
    pub friction_angle: Option<f64>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Calculation {
    pub calc_type: String,
    pub result: f64,
    pub unit: String,
    pub timestamp: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct UnitConversion {
    pub from_value: f64,
    pub from_unit: String,
    pub to_unit: String,
    pub result: f64,
    pub formula: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct TerraIDRecord {
    pub id: String,
    pub name: String,
    pub category: String,
    pub region: String,
    pub data: HashMap<String, serde_json::Value>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CacheEntry {
    pub key: String,
    pub value: String,
    pub expires_at: Option<String>,
}

// ============================================
// ERROR HANDLING
// ============================================

#[derive(Debug, thiserror::Error)]
pub enum DaharError {
    #[error("IO error: {0}")]
    Io(#[from] std::io::Error),
    #[error("JSON parse error: {0}")]
    Json(#[from] serde_json::Error),
    #[error("Network error: {0}")]
    Network(#[from] reqwest::Error),
    #[error("File not found: {0}")]
    FileNotFound(String),
    #[error("Invalid format: {0}")]
    InvalidFormat(String),
    #[error("Conversion error: {0}")]
    ConversionError(String),
}

impl serde::Serialize for DaharError {
    fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: serde::ser::Serializer,
    {
        serializer.serialize_str(self.to_string().as_ref())
    }
}

// ============================================
// TAURI COMMANDS
// ============================================

/// Read metadata from engineering project files
#[tauri::command]
async fn read_project_metadata(file_path: String) -> Result<ProjectMetadata, DaharError> {
    let path = PathBuf::from(&file_path);
    
    if !path.exists() {
        return Err(DaharError::FileNotFound(file_path));
    }

    let metadata = fs::metadata(&path)?;
    let filename = path.file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("unknown")
        .to_string();
    
    let extension = path.extension()
        .and_then(|e| e.to_str())
        .unwrap_or("unknown")
        .to_lowercase();

    // Read file content for preview and parsing
    let content = fs::read_to_string(&path).unwrap_or_default();
    let content_preview = if content.len() > 500 {
        Some(content[..500].to_string() + "...")
    } else {
        Some(content.clone())
    };

    // Parse engineering data based on file type
    let engineering_data = match extension.as_str() {
        "json" => parse_json_project(&content),
        "txt" | "geo" | "dat" => parse_text_project(&content),
        "csv" => parse_csv_project(&content),
        _ => None,
    };

    let modified = metadata.modified()
        .ok()
        .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
        .map(|d| chrono::DateTime::from_timestamp(d.as_secs() as i64, 0)
            .map(|dt| dt.format("%Y-%m-%d %H:%M:%S").to_string())
            .unwrap_or_default())
        .unwrap_or_default();

    let created = metadata.created()
        .ok()
        .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
        .map(|d| chrono::DateTime::from_timestamp(d.as_secs() as i64, 0)
            .map(|dt| dt.format("%Y-%m-%d %H:%M:%S").to_string())
            .unwrap_or_default())
        .unwrap_or_default();

    Ok(ProjectMetadata {
        filename,
        path: file_path,
        size: metadata.len(),
        modified,
        created,
        file_type: extension,
        content_preview,
        engineering_data,
    })
}

/// Parse JSON project files (TerraSim, TerraPile format)
fn parse_json_project(content: &str) -> Option<EngineeringData> {
    let json: serde_json::Value = serde_json::from_str(content).ok()?;
    
    Some(EngineeringData {
        project_name: json.get("project_name").and_then(|v| v.as_str()).map(String::from),
        author: json.get("author").and_then(|v| v.as_str()).map(String::from),
        software_version: json.get("version").and_then(|v| v.as_str()).map(String::from),
        coordinates: json.get("coordinates").map(|c| Coordinates {
            latitude: c.get("lat").and_then(|v| v.as_f64()).unwrap_or(0.0),
            longitude: c.get("lng").and_then(|v| v.as_f64()).unwrap_or(0.0),
            elevation: c.get("elevation").and_then(|v| v.as_f64()).unwrap_or(0.0),
        }),
        soil_layers: json.get("soil_layers").and_then(|layers| {
            layers.as_array().map(|arr| {
                arr.iter().filter_map(|layer| {
                    Some(SoilLayer {
                        layer_id: layer.get("id")?.as_str()?.to_string(),
                        depth_from: layer.get("depth_from")?.as_f64()?,
                        depth_to: layer.get("depth_to")?.as_f64()?,
                        soil_type: layer.get("soil_type")?.as_str()?.to_string(),
                        unit_weight: layer.get("unit_weight")?.as_f64()?,
                        cohesion: layer.get("cohesion")?.as_f64(),
                        friction_angle: layer.get("friction_angle")?.as_f64(),
                    })
                }).collect()
            })
        }),
        calculations: None,
    })
}

/// Parse text-based project files
fn parse_text_project(content: &str) -> Option<EngineeringData> {
    let mut project_name = None;
    let mut author = None;
    
    for line in content.lines().take(20) {
        if line.starts_with("PROJECT:") || line.starts_with("# Project:") {
            project_name = line.split(':').nth(1).map(|s| s.trim().to_string());
        }
        if line.starts_with("AUTHOR:") || line.starts_with("# Author:") {
            author = line.split(':').nth(1).map(|s| s.trim().to_string());
        }
    }

    Some(EngineeringData {
        project_name,
        author,
        software_version: None,
        coordinates: None,
        soil_layers: None,
        calculations: None,
    })
}

/// Parse CSV project files
fn parse_csv_project(content: &str) -> Option<EngineeringData> {
    // Simple CSV parsing for soil data
    let lines: Vec<&str> = content.lines().collect();
    if lines.len() < 2 {
        return None;
    }

    let mut soil_layers = Vec::new();
    
    for (i, line) in lines.iter().skip(1).enumerate() {
        let parts: Vec<&str> = line.split(',').collect();
        if parts.len() >= 4 {
            if let (Ok(depth_from), Ok(depth_to), Ok(unit_weight)) = (
                parts[0].trim().parse::<f64>(),
                parts[1].trim().parse::<f64>(),
                parts[3].trim().parse::<f64>(),
            ) {
                soil_layers.push(SoilLayer {
                    layer_id: format!("L{}", i + 1),
                    depth_from,
                    depth_to,
                    soil_type: parts[2].trim().to_string(),
                    unit_weight,
                    cohesion: parts.get(4).and_then(|s| s.trim().parse().ok()),
                    friction_angle: parts.get(5).and_then(|s| s.trim().parse().ok()),
                });
            }
        }
    }

    Some(EngineeringData {
        project_name: None,
        author: None,
        software_version: None,
        coordinates: None,
        soil_layers: if soil_layers.is_empty() { None } else { Some(soil_layers) },
        calculations: None,
    })
}

/// Engineering unit converter
#[tauri::command]
fn convert_engineering_units(
    value: f64,
    from_unit: String,
    to_unit: String,
    category: String,
) -> Result<UnitConversion, DaharError> {
    let result = match category.as_str() {
        "force" => convert_force(value, &from_unit, &to_unit),
        "pressure" => convert_pressure(value, &from_unit, &to_unit),
        "unit_weight" => convert_unit_weight(value, &from_unit, &to_unit),
        "length" => convert_length(value, &from_unit, &to_unit),
        "area" => convert_area(value, &from_unit, &to_unit),
        "volume" => convert_volume(value, &from_unit, &to_unit),
        "density" => convert_density(value, &from_unit, &to_unit),
        _ => return Err(DaharError::ConversionError(format!("Unknown category: {}", category))),
    };

    let formula = format!("{} {} → {} {}", value, from_unit, result, to_unit);
    
    Ok(UnitConversion {
        from_value: value,
        from_unit,
        to_unit,
        result,
        formula,
    })
}

fn convert_force(value: f64, from: &str, to: &str) -> f64 {
    // Convert to Newton first
    let in_newton = match from {
        "N" => value,
        "kN" => value * 1000.0,
        "MN" => value * 1_000_000.0,
        "kgf" => value * 9.80665,
        "tonf" => value * 9806.65,
        "lbf" => value * 4.44822,
        "kip" => value * 4448.22,
        _ => value,
    };
    
    // Convert from Newton to target
    match to {
        "N" => in_newton,
        "kN" => in_newton / 1000.0,
        "MN" => in_newton / 1_000_000.0,
        "kgf" => in_newton / 9.80665,
        "tonf" => in_newton / 9806.65,
        "lbf" => in_newton / 4.44822,
        "kip" => in_newton / 4448.22,
        _ => in_newton,
    }
}

fn convert_pressure(value: f64, from: &str, to: &str) -> f64 {
    // Convert to Pascal first
    let in_pascal = match from {
        "Pa" => value,
        "kPa" => value * 1000.0,
        "MPa" => value * 1_000_000.0,
        "GPa" => value * 1_000_000_000.0,
        "bar" => value * 100_000.0,
        "mbar" => value * 100.0,
        "psi" => value * 6894.76,
        "ksi" => value * 6_894_760.0,
        "kg/cm²" => value * 98_066.5,
        "ton/m²" => value * 9806.65,
        "atm" => value * 101_325.0,
        _ => value,
    };
    
    match to {
        "Pa" => in_pascal,
        "kPa" => in_pascal / 1000.0,
        "MPa" => in_pascal / 1_000_000.0,
        "GPa" => in_pascal / 1_000_000_000.0,
        "bar" => in_pascal / 100_000.0,
        "mbar" => in_pascal / 100.0,
        "psi" => in_pascal / 6894.76,
        "ksi" => in_pascal / 6_894_760.0,
        "kg/cm²" => in_pascal / 98_066.5,
        "ton/m²" => in_pascal / 9806.65,
        "atm" => in_pascal / 101_325.0,
        _ => in_pascal,
    }
}

fn convert_unit_weight(value: f64, from: &str, to: &str) -> f64 {
    // Convert to kN/m³ first
    let in_kn_m3 = match from {
        "kN/m³" => value,
        "N/m³" => value / 1000.0,
        "kg/m³" => value * 9.80665 / 1000.0,
        "g/cm³" => value * 9.80665,
        "t/m³" => value * 9.80665,
        "lb/ft³" => value * 0.157087,
        "pcf" => value * 0.157087,
        _ => value,
    };
    
    match to {
        "kN/m³" => in_kn_m3,
        "N/m³" => in_kn_m3 * 1000.0,
        "kg/m³" => in_kn_m3 * 1000.0 / 9.80665,
        "g/cm³" => in_kn_m3 / 9.80665,
        "t/m³" => in_kn_m3 / 9.80665,
        "lb/ft³" => in_kn_m3 / 0.157087,
        "pcf" => in_kn_m3 / 0.157087,
        _ => in_kn_m3,
    }
}

fn convert_length(value: f64, from: &str, to: &str) -> f64 {
    let in_meter = match from {
        "m" => value,
        "cm" => value / 100.0,
        "mm" => value / 1000.0,
        "km" => value * 1000.0,
        "ft" => value * 0.3048,
        "in" => value * 0.0254,
        "yd" => value * 0.9144,
        "mi" => value * 1609.34,
        _ => value,
    };
    
    match to {
        "m" => in_meter,
        "cm" => in_meter * 100.0,
        "mm" => in_meter * 1000.0,
        "km" => in_meter / 1000.0,
        "ft" => in_meter / 0.3048,
        "in" => in_meter / 0.0254,
        "yd" => in_meter / 0.9144,
        "mi" => in_meter / 1609.34,
        _ => in_meter,
    }
}

fn convert_area(value: f64, from: &str, to: &str) -> f64 {
    let in_m2 = match from {
        "m²" => value,
        "cm²" => value / 10_000.0,
        "mm²" => value / 1_000_000.0,
        "km²" => value * 1_000_000.0,
        "ft²" => value * 0.092903,
        "in²" => value * 0.00064516,
        "yd²" => value * 0.836127,
        "acre" => value * 4046.86,
        "ha" => value * 10_000.0,
        _ => value,
    };
    
    match to {
        "m²" => in_m2,
        "cm²" => in_m2 * 10_000.0,
        "mm²" => in_m2 * 1_000_000.0,
        "km²" => in_m2 / 1_000_000.0,
        "ft²" => in_m2 / 0.092903,
        "in²" => in_m2 / 0.00064516,
        "yd²" => in_m2 / 0.836127,
        "acre" => in_m2 / 4046.86,
        "ha" => in_m2 / 10_000.0,
        _ => in_m2,
    }
}

fn convert_volume(value: f64, from: &str, to: &str) -> f64 {
    let in_m3 = match from {
        "m³" => value,
        "cm³" => value / 1_000_000.0,
        "mm³" => value / 1_000_000_000.0,
        "L" => value / 1000.0,
        "mL" => value / 1_000_000.0,
        "ft³" => value * 0.0283168,
        "in³" => value * 1.6387e-5,
        "gal" => value * 0.00378541,
        _ => value,
    };
    
    match to {
        "m³" => in_m3,
        "cm³" => in_m3 * 1_000_000.0,
        "mm³" => in_m3 * 1_000_000_000.0,
        "L" => in_m3 * 1000.0,
        "mL" => in_m3 * 1_000_000.0,
        "ft³" => in_m3 / 0.0283168,
        "in³" => in_m3 / 1.6387e-5,
        "gal" => in_m3 / 0.00378541,
        _ => in_m3,
    }
}

fn convert_density(value: f64, from: &str, to: &str) -> f64 {
    let in_kg_m3 = match from {
        "kg/m³" => value,
        "g/cm³" => value * 1000.0,
        "t/m³" => value * 1000.0,
        "lb/ft³" => value * 16.0185,
        "lb/in³" => value * 27_679.9,
        _ => value,
    };
    
    match to {
        "kg/m³" => in_kg_m3,
        "g/cm³" => in_kg_m3 / 1000.0,
        "t/m³" => in_kg_m3 / 1000.0,
        "lb/ft³" => in_kg_m3 / 16.0185,
        "lb/in³" => in_kg_m3 / 27_679.9,
        _ => in_kg_m3,
    }
}

/// Get all available units for a category
#[tauri::command]
fn get_engineering_units(category: String) -> Vec<String> {
    match category.as_str() {
        "force" => vec![
            "N", "kN", "MN", "kgf", "tonf", "lbf", "kip"
        ].into_iter().map(String::from).collect(),
        "pressure" => vec![
            "Pa", "kPa", "MPa", "GPa", "bar", "mbar", 
            "psi", "ksi", "kg/cm²", "ton/m²", "atm"
        ].into_iter().map(String::from).collect(),
        "unit_weight" => vec![
            "kN/m³", "N/m³", "kg/m³", "g/cm³", "t/m³", "lb/ft³", "pcf"
        ].into_iter().map(String::from).collect(),
        "length" => vec![
            "m", "cm", "mm", "km", "ft", "in", "yd", "mi"
        ].into_iter().map(String::from).collect(),
        "area" => vec![
            "m²", "cm²", "mm²", "km²", "ft²", "in²", "yd²", "acre", "ha"
        ].into_iter().map(String::from).collect(),
        "volume" => vec![
            "m³", "cm³", "mm³", "L", "mL", "ft³", "in³", "gal"
        ].into_iter().map(String::from).collect(),
        "density" => vec![
            "kg/m³", "g/cm³", "t/m³", "lb/ft³", "lb/in³"
        ].into_iter().map(String::from).collect(),
        _ => vec![],
    }
}

/// Get all unit categories
#[tauri::command]
fn get_unit_categories() -> Vec<HashMap<String, String>> {
    vec![
        HashMap::from([
            ("id".to_string(), "force".to_string()),
            ("name".to_string(), "Force".to_string()),
            ("description".to_string(), "Force units (N, kN, MN, etc.)".to_string()),
        ]),
        HashMap::from([
            ("id".to_string(), "pressure".to_string()),
            ("name".to_string(), "Pressure/Stress".to_string()),
            ("description".to_string(), "Pressure and stress units (Pa, MPa, psi, etc.)".to_string()),
        ]),
        HashMap::from([
            ("id".to_string(), "unit_weight".to_string()),
            ("name".to_string(), "Unit Weight".to_string()),
            ("description".to_string(), "Unit weight for soil and materials".to_string()),
        ]),
        HashMap::from([
            ("id".to_string(), "length".to_string()),
            ("name".to_string(), "Length".to_string()),
            ("description".to_string(), "Length and distance units".to_string()),
        ]),
        HashMap::from([
            ("id".to_string(), "area".to_string()),
            ("name".to_string(), "Area".to_string()),
            ("description".to_string(), "Area units".to_string()),
        ]),
        HashMap::from([
            ("id".to_string(), "volume".to_string()),
            ("name".to_string(), "Volume".to_string()),
            ("description".to_string(), "Volume units".to_string()),
        ]),
        HashMap::from([
            ("id".to_string(), "density".to_string()),
            ("name".to_string(), "Density".to_string()),
            ("description".to_string(), "Density and mass density units".to_string()),
        ]),
    ]
}

/// Query TerraID database (mock implementation - connect to real API in production)
#[tauri::command]
async fn query_terraid(
    query: String,
    category: Option<String>,
    region: Option<String>,
) -> Result<Vec<TerraIDRecord>, DaharError> {
    // This is a mock implementation
    // In production, this would connect to the TerraID API
    
    let mock_data = vec![
        TerraIDRecord {
            id: "terra-001".to_string(),
            name: "Jakarta Soil Database".to_string(),
            category: "soil_data".to_string(),
            region: "DKI Jakarta".to_string(),
            data: {
                let mut map = HashMap::new();
                map.insert("samples".to_string(), serde_json::json!(1250));
                map.insert("last_updated".to_string(), serde_json::json!("2024-01-15"));
                map
            },
        },
        TerraIDRecord {
            id: "terra-002".to_string(),
            name: "Bandung Geotechnical Survey".to_string(),
            category: "geotechnical".to_string(),
            region: "Jawa Barat".to_string(),
            data: {
                let mut map = HashMap::new();
                map.insert("boreholes".to_string(), serde_json::json!(89));
                map.insert("depth_max".to_string(), serde_json::json!("45m"));
                map
            },
        },
        TerraIDRecord {
            id: "terra-003".to_string(),
            name: "Surabaya Foundation Parameters".to_string(),
            category: "foundation".to_string(),
            region: "Jawa Timur".to_string(),
            data: {
                let mut map = HashMap::new();
                map.insert("projects".to_string(), serde_json::json!(34));
                map.insert("bearing_capacity".to_string(), serde_json::json!("250-800 kPa"));
                map
            },
        },
    ];
    
    // Filter based on query
    let filtered: Vec<TerraIDRecord> = mock_data
        .into_iter()
        .filter(|r| {
            let matches_query = r.name.to_lowercase().contains(&query.to_lowercase()) ||
                              r.id.to_lowercase().contains(&query.to_lowercase());
            let matches_category = category.as_ref()
                .map(|c| r.category == *c)
                .unwrap_or(true);
            let matches_region = region.as_ref()
                .map(|reg| r.region.to_lowercase().contains(&reg.to_lowercase()))
                .unwrap_or(true);
            
            matches_query && matches_category && matches_region
        })
        .collect();
    
    Ok(filtered)
}

/// Get TerraID categories
#[tauri::command]
fn get_terraid_categories() -> Vec<HashMap<String, String>> {
    vec![
        HashMap::from([
            ("id".to_string(), "soil_data".to_string()),
            ("name".to_string(), "Soil Data".to_string()),
        ]),
        HashMap::from([
            ("id".to_string(), "geotechnical".to_string()),
            ("name".to_string(), "Geotechnical".to_string()),
        ]),
        HashMap::from([
            ("id".to_string(), "foundation".to_string()),
            ("name".to_string(), "Foundation".to_string()),
        ]),
        HashMap::from([
            ("id".to_string(), "seismic".to_string()),
            ("name".to_string(), "Seismic Data".to_string()),
        ]),
        HashMap::from([
            ("id".to_string(), "hydrology".to_string()),
            ("name".to_string(), "Hydrology".to_string()),
        ]),
    ]
}

/// Cache management
#[tauri::command]
async fn set_cache_item(
    app_handle: tauri::AppHandle,
    key: String,
    value: String,
    ttl_seconds: Option<u64>,
) -> Result<(), DaharError> {
    let app_dir = app_handle.path_resolver().app_data_dir()
        .ok_or_else(|| DaharError::Io(std::io::Error::new(
            std::io::ErrorKind::NotFound,
            "App data directory not found"
        )))?;
    
    let cache_dir = app_dir.join("cache");
    fs::create_dir_all(&cache_dir)?;
    
    let cache_file = cache_dir.join(format!("{}.json", key));
    
    let entry = CacheEntry {
        key: key.clone(),
        value,
        expires_at: ttl_seconds.map(|ttl| {
            let expiry = std::time::SystemTime::now() + std::time::Duration::from_secs(ttl);
            let secs = expiry.duration_since(std::time::UNIX_EPOCH)
                .unwrap_or_default()
                .as_secs();
            chrono::DateTime::from_timestamp(secs as i64, 0)
                .map(|dt| dt.to_rfc3339())
                .unwrap_or_default()
        }),
    };
    
    let content = serde_json::to_string(&entry)?;
    fs::write(cache_file, content)?;
    
    Ok(())
}

#[tauri::command]
async fn get_cache_item(
    app_handle: tauri::AppHandle,
    key: String,
) -> Result<Option<String>, DaharError> {
    let app_dir = app_handle.path_resolver().app_data_dir()
        .ok_or_else(|| DaharError::Io(std::io::Error::new(
            std::io::ErrorKind::NotFound,
            "App data directory not found"
        )))?;
    
    let cache_file = app_dir.join("cache").join(format!("{}.json", key));
    
    if !cache_file.exists() {
        return Ok(None);
    }
    
    let content = fs::read_to_string(&cache_file)?;
    let entry: CacheEntry = serde_json::from_str(&content)?;
    
    // Check expiration
    if let Some(expires_at) = entry.expires_at {
        let expiry = chrono::DateTime::parse_from_rfc3339(&expires_at)
            .map(|dt| dt.with_timezone(&chrono::Utc))
            .unwrap_or_else(|_| chrono::Utc::now() - chrono::Duration::seconds(1));
        
        if chrono::Utc::now() > expiry {
            // Expired, delete and return None
            let _ = fs::remove_file(&cache_file);
            return Ok(None);
        }
    }
    
    Ok(Some(entry.value))
}

#[tauri::command]
async fn clear_cache(app_handle: tauri::AppHandle) -> Result<(), DaharError> {
    let app_dir = app_handle.path_resolver().app_data_dir()
        .ok_or_else(|| DaharError::Io(std::io::Error::new(
            std::io::ErrorKind::NotFound,
            "App data directory not found"
        )))?;
    
    let cache_dir = app_dir.join("cache");
    
    if cache_dir.exists() {
        fs::remove_dir_all(&cache_dir)?;
        fs::create_dir_all(&cache_dir)?;
    }
    
    Ok(())
}

/// Toggle DevTools
#[tauri::command]
fn toggle_devtools(window: Window) {
    #[cfg(debug_assertions)]
    {
        window.open_devtools();
    }
}

/// Open external URL in system browser
#[tauri::command]
async fn open_external(url: String) -> Result<(), DaharError> {
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("cmd")
            .args(["/c", "start", &url])
            .spawn()
            .map_err(|e| DaharError::Io(std::io::Error::new(
                std::io::ErrorKind::Other,
                format!("Failed to open URL: {}", e)
            )))?;
    }
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg(&url)
            .spawn()
            .map_err(|e| DaharError::Io(std::io::Error::new(
                std::io::ErrorKind::Other,
                format!("Failed to open URL: {}", e)
            )))?;
    }
    #[cfg(target_os = "linux")]
    {
        std::process::Command::new("xdg-open")
            .arg(&url)
            .spawn()
            .map_err(|e| DaharError::Io(std::io::Error::new(
                std::io::ErrorKind::Other,
                format!("Failed to open URL: {}", e)
            )))?;
    }
    Ok(())
}

/// Get system info
#[tauri::command]
fn get_system_info() -> HashMap<String, String> {
    let mut info = HashMap::new();
    
    info.insert("platform".to_string(), std::env::consts::OS.to_string());
    info.insert("arch".to_string(), std::env::consts::ARCH.to_string());
    info.insert("family".to_string(), std::env::consts::FAMILY.to_string());
    
    #[cfg(target_os = "windows")]
    info.insert("os_type".to_string(), "Windows".to_string());
    #[cfg(target_os = "macos")]
    info.insert("os_type".to_string(), "macOS".to_string());
    #[cfg(target_os = "linux")]
    info.insert("os_type".to_string(), "Linux".to_string());
    
    info
}

/// Check if FastAPI server is running
#[tauri::command]
async fn check_fastapi_status(url: String) -> Result<bool, DaharError> {
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(10))
        .build()
        .map_err(|e| DaharError::Io(std::io::Error::new(
            std::io::ErrorKind::Other,
            format!("Failed to build client: {}", e)
        )))?;
    
    match client.get(&url)
        .header("User-Agent", "DaharBrowser/1.0")
        .send()
        .await 
    {
        Ok(response) => Ok(response.status().is_success()),
        Err(_) => Ok(false),
    }
}

/// Make HTTP request to local FastAPI server
#[tauri::command]
async fn fastapi_request(
    method: String,
    endpoint: String,
    body: Option<String>,
) -> Result<String, DaharError> {
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(30))
        .build()
        .map_err(|e| DaharError::Io(std::io::Error::new(
            std::io::ErrorKind::Other,
            format!("Failed to build client: {}", e)
        )))?;
    
    let response = match method.as_str() {
        "GET" => client.get(&endpoint).send().await,
        "POST" => {
            let req_body = body.unwrap_or_default();
            client.post(&endpoint)
                .header("Content-Type", "application/json")
                .body(req_body)
                .send()
                .await
        },
        "PUT" => {
            let req_body = body.unwrap_or_default();
            client.put(&endpoint)
                .header("Content-Type", "application/json")
                .body(req_body)
                .send()
                .await
        },
        "DELETE" => client.delete(&endpoint).send().await,
        _ => return Err(DaharError::ConversionError("Invalid HTTP method".to_string())),
    };
    
    match response {
        Ok(resp) => {
            let text = resp.text().await
                .map_err(|e| DaharError::Io(std::io::Error::new(
                    std::io::ErrorKind::Other,
                    format!("Failed to read response: {}", e)
                )))?;
            Ok(text)
        },
        Err(e) => Err(DaharError::Io(std::io::Error::new(
            std::io::ErrorKind::Other,
            format!("Request failed: {}", e)
        ))),
    }
}

/// Fetch website title (Bypass CORS)
#[tauri::command]
async fn fetch_title(url: String) -> Result<String, String> {
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(10))
        .build()
        .map_err(|e| e.to_string())?;

    let response = client.get(&url)
        .header("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if !response.status().is_success() {
        return Err(format!("HTTP Error: {}", response.status()));
    }

    let text = response.text().await.map_err(|e| e.to_string())?;
    
    // Simple regex-free parsing for <title> tag
    if let Some(start_idx) = text.find("<title>") {
        let after_start = &text[start_idx + 7..];
        if let Some(end_idx) = after_start.find("</title>") {
            let title = &after_start[..end_idx];
            return Ok(title.trim().to_string());
        }
    }
    
    // Also try checking for capitalized <TITLE> or with attributes
    if let Some(title_tag_start) = text.to_lowercase().find("<title") {
        let after_tag_start = &text[title_tag_start..];
        if let Some(tag_end) = after_tag_start.find('>') {
            let content_start = &after_tag_start[tag_end + 1..];
            if let Some(close_tag) = content_start.to_lowercase().find("</title>") {
                let title = &content_start[..close_tag];
                return Ok(title.trim().to_string());
            }
        }
    }

    Err("Title not found".to_string())
}

// ============================================
// MULTI-WINDOW TAB MANAGEMENT
// ============================================

/// Open a new native window for a browser tab
#[tauri::command]
async fn open_tab_window(
    app: tauri::AppHandle,
    label: String,
    url: String,
    x: f64,
    y: f64,
    width: f64,
    height: f64,
) -> Result<(), String> {
    // Close existing window with same label if it exists
    if let Some(existing) = app.get_window(&label) {
        let _ = existing.close();
    }

    let window_url = WindowUrl::External(url.parse().map_err(|e: url::ParseError| e.to_string())?);
    
    let _window = WindowBuilder::new(&app, &label, window_url)
        .title("DaharBrowser Tab")
        .inner_size(width, height)
        .position(x, y)
        .decorations(false)
        .skip_taskbar(true)
        .visible(true)
        .initialization_script(
            r#"
            document.addEventListener('contextmenu', event => {
                event.preventDefault();
            });
            "#
        )
        .build()
        .map_err(|e| e.to_string())?;

    Ok(())
}

/// Open an external URL in a standalone decorated Tauri window
#[tauri::command]
async fn open_url(app: tauri::AppHandle, label: String, url: String) -> Result<(), String> {
    if let Some(existing) = app.get_window(&label) {
        let parsed_url: url::Url = url.parse().map_err(|e: url::ParseError| e.to_string())?;
        existing.eval(&format!("window.location.href = '{}'", parsed_url.as_str()))
            .map_err(|e| e.to_string())?;
        existing.show().unwrap();
        existing.set_focus().unwrap();
        return Ok(());
    }

    let window_url = WindowUrl::External(url.parse().map_err(|e: url::ParseError| e.to_string())?);
    
    WindowBuilder::new(&app, &label, window_url)
        .title(format!("DaharBrowser - {}", url))
        .inner_size(1024.0, 768.0)
        .decorations(true) // Native OS window frame
        .visible(true)
        .build()
        .map_err(|e| e.to_string())?;

    Ok(())
}

/// Close a tab window
#[tauri::command]
async fn close_tab_window(app: tauri::AppHandle, label: String) -> Result<(), String> {
    if let Some(window) = app.get_window(&label) {
        window.close().map_err(|e| e.to_string())?;
    }
    Ok(())
}

/// Show a tab window
#[tauri::command]
async fn show_tab_window(app: tauri::AppHandle, label: String) -> Result<(), String> {
    if let Some(window) = app.get_window(&label) {
        window.show().map_err(|e| e.to_string())?;
        window.set_focus().map_err(|e| e.to_string())?;
    }
    Ok(())
}

/// Hide a tab window
#[tauri::command]
async fn hide_tab_window(app: tauri::AppHandle, label: String) -> Result<(), String> {
    if let Some(window) = app.get_window(&label) {
        window.hide().map_err(|e| e.to_string())?;
    }
    Ok(())
}

/// Navigate a tab window to a new URL
#[tauri::command]
async fn navigate_tab_window(app: tauri::AppHandle, label: String, url: String) -> Result<(), String> {
    if let Some(window) = app.get_window(&label) {
        let parsed_url: url::Url = url.parse().map_err(|e: url::ParseError| e.to_string())?;
        window.eval(&format!("window.location.href = '{}'", parsed_url.as_str()))
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

// ============================================
// WEBVIEW NAVIGATION COMMANDS
// ============================================

#[tauri::command]
async fn go_back(app: AppHandle, label: String) -> Result<(), String> {
    if let Some(window) = app.get_window(&label) {
        window.eval("window.history.back()").map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
async fn go_forward(app: AppHandle, label: String) -> Result<(), String> {
    if let Some(window) = app.get_window(&label) {
        window.eval("window.history.forward()").map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
async fn refresh_tab(app: AppHandle, label: String) -> Result<(), String> {
    if let Some(window) = app.get_window(&label) {
        window.eval("window.location.reload()").map_err(|e| e.to_string())?;
    }
    Ok(())
}

// ============================================
// MULTI-WINDOW TAB MANAGEMENT (EMBEDDED LAYERS)
// ============================================

/// Mount a new native webview as a child of the main window
#[tauri::command]
async fn mount_webview(
    app: AppHandle,
    label: String,
    url: String,
    x: f64,
    y: f64,
    width: f64,
    height: f64,
) -> Result<(), String> {
    let main_window = app.get_window("main").ok_or("Main window not found")?;
    let main_hwnd = main_window.hwnd().map_err(|e| e.to_string())?;

    // Check if window already exists
    if let Some(existing) = app.get_window(&label) {
        let child_hwnd = existing.hwnd().map_err(|e| e.to_string())?;
        
        unsafe {
            let _ = SetWindowPos(
                HWND(child_hwnd.0 as _),
                HWND_TOP,
                x as i32,
                y as i32,
                width as i32,
                height as i32,
                SWP_NOZORDER | SWP_SHOWWINDOW
            );
        }

        // Robust URL matching to prevent redundant reloads (ignore trailing slashes)
        let normalized_current = existing.url().to_string().trim_end_matches('/').to_string();
        let normalized_target = url.trim_end_matches('/').to_string();
        
        if normalized_current != normalized_target {
             let _ = existing.eval(&format!("window.location.href = '{}';", url));
        }
        existing.show().ok();
        return Ok(());
    }

    let window_url = if url.starts_with("dahar://welcome") {
        WindowUrl::App("welcome.html".into())
    } else {
        WindowUrl::External(url.parse().map_err(|e: url::ParseError| e.to_string())?)
    };

    let js_bridge = r#"
        (function() {
            // State management for bridge
            window.__DAHAR_STATE__ = {
                lastUrl: window.location.href,
                lastTitle: document.title,
                label: "{{LABEL}}",
                isInternal: false
            };

            const daharEmit = (event, payload) => {
                const label = window.__DAHAR_STATE__.label;
                
                // For new-tab-request: use custom protocol (works on ALL domains)
                if (event === 'new-tab-request' && payload && payload.url) {
                    new Image().src = 'daharcmd://cmd/new-tab?url=' + encodeURIComponent(payload.url);
                    return;
                }
                
                // For other events: try Tauri API (only on app origin)
                if (window.__TAURI__) {
                    window.__TAURI__.event.emit(event, { ...payload, label });
                }
            };

            const sync = () => {
                const state = window.__DAHAR_STATE__;
                
                // URL Sync
                if (window.location.href !== state.lastUrl) {
                    state.lastUrl = window.location.href;
                    daharEmit('url-changed', { url: state.lastUrl });
                }
                
                // Title Sync (Ignore our own bridge prefix)
                if (document.title !== state.lastTitle && !document.title.startsWith("__DAHAR_BRIDGE__:")) {
                    state.lastTitle = document.title;
                    daharEmit('title-changed', { title: state.lastTitle, realTitle: state.lastTitle });
                }
            };

            // Hook into history for SPA support (instant sync)
            const wrap = (type) => {
                const orig = history[type];
                return function() {
                    const rv = orig.apply(this, arguments);
                    sync();
                    return rv;
                };
            };
            history.pushState = wrap('pushState');
            history.replaceState = wrap('replaceState');
            window.addEventListener('popstate', sync);
            window.addEventListener('hashchange', sync);

            // Context Menu Logic
            let menu = null;
            const hideMenu = () => { if (menu) menu.style.display = 'none'; };

            document.addEventListener('contextmenu', e => {
                e.preventDefault();
                const anchor = e.target.closest('a');
                
                if (!menu) {
                    menu = document.createElement('div');
                    menu.style.cssText = `
                        position: fixed; z-index: 1000000; background: #1e1e1e; border: 1px solid #444;
                        border-radius: 8px; padding: 6px 0; min-width: 180px; box-shadow: 0 4px 15px rgba(0,0,0,0.6);
                        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                        color: #eee; font-size: 13px; user-select: none;
                    `;
                    document.body.appendChild(menu);
                }

                menu.innerHTML = '';
                const createItem = (text, onClick) => {
                    const item = document.createElement('div');
                    item.style.cssText = `padding: 8px 14px; cursor: pointer;`;
                    item.textContent = text;
                    item.onmouseover = () => item.style.background = '#333';
                    item.onmouseout = () => item.style.background = 'transparent';
                    item.onclick = (ev) => { ev.stopPropagation(); onClick(); hideMenu(); };
                    return item;
                };

                if (anchor && anchor.href) {
                    menu.appendChild(createItem('Open link in new tab', () => daharEmit('new-tab-request', { url: anchor.href })));
                    menu.appendChild(createItem('Copy link address', () => navigator.clipboard.writeText(anchor.href)));
                    const hr = document.createElement('div');
                    hr.style.cssText = 'height:1px; background:#444; margin:4px 0;';
                    menu.appendChild(hr);
                }

                menu.appendChild(createItem('Reload', () => window.location.reload()));
                menu.appendChild(createItem('Back', () => window.history.back()));
                menu.appendChild(createItem('Forward', () => window.history.forward()));

                menu.style.display = 'block';
                let x = e.clientX, y = e.clientY;
                if (x + 200 > window.innerWidth) x -= 200;
                if (y + 200 > window.innerHeight) y -= 150;
                menu.style.left = x + 'px'; menu.style.top = y + 'px';
            });

            document.addEventListener('click', hideMenu);
            window.addEventListener('scroll', hideMenu, true);
            window.addEventListener('resize', hideMenu);

            // Intercept window.open
            const origOpen = window.open;
            window.open = function(url) {
                if (url) { daharEmit('new-tab-request', { url: url.toString() }); return null; }
                return origOpen.apply(this, arguments);
            };

            // Intercept target="_blank"
            document.addEventListener('click', e => {
                const anchor = e.target.closest('a');
                if (anchor && anchor.href && (anchor.target === '_blank' || e.button === 1 || e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    daharEmit('new-tab-request', { url: anchor.href });
                }
            }, true);

            // Periodical sync fallback
            setInterval(sync, 500);

            // Initial report
            sync();
            daharEmit('page-load-complete', {});
        })();
    "#;

    let js_bridge_processed = js_bridge.replace("{{LABEL}}", &label);

    let child_window = WindowBuilder::new(&app, &label, window_url)
        .title("DaharBrowser Layer")
        .inner_size(width, height)
        .position(x, y)
        .decorations(false)
        .skip_taskbar(true)
        .visible(false)
        .initialization_script(&js_bridge_processed)
        .build()
        .map_err(|e| e.to_string())?;

    let child_hwnd = child_window.hwnd().map_err(|e| e.to_string())?;

    unsafe {
        // Set the main window as the parent
        let _ = SetParent(HWND(child_hwnd.0 as _), HWND(main_hwnd.0 as _));
        
        // Apply WS_CHILD style so it becomes a real embedded child
        SetWindowLongW(HWND(child_hwnd.0 as _), GWL_STYLE, (WS_CHILD | WS_VISIBLE | WS_CLIPSIBLINGS).0 as i32);

        // Position within parent using Win32 for precise child coordinates
        // Using SWP_FRAMECHANGED forces the inner webview to recalculate layout
        let _ = SetWindowPos(
            HWND(child_hwnd.0 as _),
            HWND_TOP,
            x as i32,
            y as i32,
            width as i32,
            height as i32,
            SWP_NOZORDER | SWP_SHOWWINDOW | SWP_FRAMECHANGED | SWP_NOACTIVATE
        );
    }

    // Give the OS a moment to process the message queue
    std::thread::sleep(std::time::Duration::from_millis(50));

    // Global Event Bridge: Listen for events on child and re-emit globally
    let main_window = app.get_window("main").ok_or("Main window not found")?;
    
    child_window.listen("new-tab-request", move |event| {
        if let Some(payload) = event.payload() {
            let _ = main_window.emit("new-tab-request", payload);
        }
    });

    let main_window_for_load = app.get_window("main").ok_or("Main window not found")?;
    let child_label_for_load = label.clone();
    child_window.listen("page-load-complete", move |_| {
        let _ = main_window_for_load.emit("page-load-complete", serde_json::json!({ "label": child_label_for_load }));
    });

    // === DIRECT URL/TITLE POLLER (bypasses broken Title Bridge) ===
    // We use child_window.url() which reads the webview URL directly via Tauri API.
    // This works regardless of WS_CHILD reparenting, unlike document.title bridge.
    let main_window_for_sync = app.get_window("main").ok_or("Main window not found")?;
    let child_window_for_sync = child_window.clone();
    let sync_label = label.clone();
    
    tauri::async_runtime::spawn(async move {
        let mut interval = tokio::time::interval(std::time::Duration::from_millis(300));
        let mut last_url = String::new();
        
        loop {
            interval.tick().await;
            
            // Read current URL directly from webview (guaranteed to work)
            let current_url = child_window_for_sync.url().to_string();
            
            if current_url != last_url && !current_url.is_empty() {
                println!("[SyncPoller] URL changed: {} -> {} (label: {})", last_url, current_url, sync_label);
                last_url = current_url.clone();
                let _ = main_window_for_sync.emit("url-changed", serde_json::json!({
                    "url": current_url,
                    "label": sync_label
                }));
            }
            
            // For title: inject a tiny JS that emits the title back via eval
            // We use eval to read document.title and re-emit as a Tauri event
            let title_js = format!(
                r#"
                if (window.__TAURI__) {{
                    window.__TAURI__.event.emit('title-changed', {{ title: document.title, label: '{}' }});
                }}
                "#,
                sync_label
            );
            let _ = child_window_for_sync.eval(&title_js);
        }
    });
    
    // Title is now fetched from the React side when URL changes (via fetch_title command)

    let main_window_for_focus = app.get_window("main").ok_or("Main window not found")?;
    child_window.listen("focus-address-bar", move |_| {
        let _ = main_window_for_focus.emit("focus-address-bar", ());
    });

    child_window.show().map_err(|e| e.to_string())?;
    Ok(())
}

/// Switch to a specific webview layer and hide others
#[tauri::command]
async fn switch_webview(app: AppHandle, active_label: Option<String>) -> Result<(), String> {
    for (label, window) in app.windows() {
        if label == "main" { continue; }
        
        if let Some(ref active) = active_label {
            if label == *active {
                // Ensure it's shown and brought to front
                window.show().map_err(|e| e.to_string())?;
                let _ = window.set_focus();
                
                // Force a repaint by calling SetWindowPos again (refresh)
                if let Ok(hwnd) = window.hwnd() {
                    unsafe {
                        let _ = SetWindowPos(
                            HWND(hwnd.0 as _),
                            HWND_TOP,
                            0, 0, 0, 0,
                            windows::Win32::UI::WindowsAndMessaging::SWP_NOMOVE | 
                            windows::Win32::UI::WindowsAndMessaging::SWP_NOSIZE | 
                            SWP_SHOWWINDOW | SWP_FRAMECHANGED
                        );
                    }
                }
            } else {
                window.hide().map_err(|e| e.to_string())?;
            }
        } else {
            window.hide().map_err(|e| e.to_string())?;
        }
    }
    Ok(())
}

/// Resize and reposition a tab window
#[tauri::command]
async fn resize_tab_window(
    app: tauri::AppHandle,
    label: String,
    x: f64,
    y: f64,
    width: f64,
    height: f64,
) -> Result<(), String> {
    if let Some(window) = app.get_window(&label) {
        let child_hwnd = window.hwnd().map_err(|e| e.to_string())?;
        unsafe {
            let _ = SetWindowPos(
                HWND(child_hwnd.0 as _),
                HWND_TOP,
                x as i32,
                y as i32,
                width as i32,
                height as i32,
                SWP_NOZORDER | SWP_SHOWWINDOW
            );
        }
    }
    Ok(())
}

// ============================================
// MAIN APPLICATION
// ============================================

fn main() {
    // Create system tray menu
    let tray_menu = SystemTrayMenu::new()
        .add_item(CustomMenuItem::new("show", "Show DaharBrowser"))
        .add_item(CustomMenuItem::new("hide", "Hide"))
        .add_native_item(tauri::SystemTrayMenuItem::Separator)
        .add_item(CustomMenuItem::new("quit", "Quit"));

    let system_tray = SystemTray::new().with_menu(tray_menu);

    tauri::Builder::default()
        .system_tray(system_tray)
        .on_system_tray_event(|app, event| {
            match event {
                SystemTrayEvent::LeftClick { .. } => {
                    if let Some(window) = app.get_window("main") {
                        window.show().unwrap();
                        window.set_focus().unwrap();
                    }
                }
                SystemTrayEvent::MenuItemClick { id, .. } => {
                    match id.as_str() {
                        "show" => {
                            if let Some(window) = app.get_window("main") {
                                window.show().unwrap();
                                window.set_focus().unwrap();
                            }
                        }
                        "hide" => {
                            if let Some(window) = app.get_window("main") {
                                window.hide().unwrap();
                            }
                        }
                        "quit" => {
                            std::process::exit(0);
                        }
                        _ => {}
                    }
                }
                _ => {}
            }
        })
        .on_window_event(|event| {
            if event.window().label() == "main" {
                match event.event() {
                    WindowEvent::CloseRequested { api, .. } => {
                        event.window().hide().unwrap();
                        api.prevent_close();
                    }
                    WindowEvent::Moved(_) | WindowEvent::Resized(_) => {
                        // When main window moves or resizes, emit an event to frontend
                        // so it can recalculate and move the active tab window
                        let _ = event.window().emit("main-window-moved", ());
                    }
                    _ => {}
                }
            }
        })
        .register_uri_scheme_protocol("daharcmd", |app, request| {
            let uri = request.uri().to_string();
            println!("[DaharCmd] Received: {}", uri);
            
            // Parse: daharcmd://cmd/new-tab?url=ENCODED
            if uri.contains("new-tab") {
                if let Some(url_part) = uri.split("url=").nth(1) {
                    // URL decode using the url crate (already a Tauri dependency)
                    let decoded: String = url::form_urlencoded::parse(url_part.as_bytes())
                        .map(|(k, v)| if v.is_empty() { k.to_string() } else { format!("{}={}", k, v) })
                        .collect::<Vec<_>>()
                        .join("&");
                    // If the above is too complex, just try direct parse
                    let final_url = if decoded.is_empty() { 
                        url_part.replace("%3A", ":").replace("%2F", "/").replace("%3F", "?").replace("%3D", "=").replace("%26", "&").replace("%23", "#")
                    } else { 
                        decoded 
                    };
                    println!("[DaharCmd] Opening new tab: {}", final_url);
                    if let Some(main_win) = app.get_window("main") {
                        let _ = main_win.emit("new-tab-request", serde_json::json!({"url": final_url}));
                    }
                }
            }
            
            tauri::http::ResponseBuilder::new()
                .status(200)
                .header("Access-Control-Allow-Origin", "*")
                .body(Vec::new())
        })
        .invoke_handler(tauri::generate_handler![
            read_project_metadata,
            convert_engineering_units,
            get_engineering_units,
            get_unit_categories,
            query_terraid,
            get_terraid_categories,
            set_cache_item,
            get_cache_item,
            clear_cache,
            toggle_devtools,
            open_external,
            get_system_info,
            check_fastapi_status,
            fastapi_request,
            fetch_title,
            open_tab_window,
            close_tab_window,
            show_tab_window,
            hide_tab_window,
            navigate_tab_window,
            resize_tab_window,
            open_url,
            mount_webview,
            switch_webview,
            go_back,
            go_forward,
            refresh_tab,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

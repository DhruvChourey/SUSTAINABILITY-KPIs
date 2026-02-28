from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# ── Mock Campus Data ──────────────────────────────────────────────
CAMPUS_DATA = {
    "total_annual_energy_kwh": 4_800_000,
    "total_students": 12_000,
    "renewable_generation_kwh": 1_680_000,
    "total_energy_consumption_kwh": 4_800_000,
    "baseline_peak_kw": 2_400,
    "optimized_peak_kw": 1_800,
    "campus_area_m2": 120_000,
}

# Baseline / previous-period values (for trend calculation)
BASELINE_YEAR = 2024
CURRENT_YEAR = 2025

PREV_DATA = {
    "total_annual_energy_kwh": 5_100_000,
    "total_students": 11_800,
    "renewable_generation_kwh": 1_400_000,
    "total_energy_consumption_kwh": 5_100_000,
    "baseline_peak_kw": 2_400,
    "optimized_peak_kw": 1_920,
    "campus_area_m2": 120_000,
}


# ── 6-Month Trend Data (mock, structured dynamically) ─────────
# Each list = monthly values from oldest → newest (6 months)
MONTHLY_TRENDS = {
    "kwh_per_student": {
        "labels": ["Sep 2024", "Oct 2024", "Nov 2024", "Dec 2024", "Jan 2025", "Feb 2025"],
        "values": [432.2, 425.8, 418.0, 412.5, 406.1, 400.0],
    },
    "renewable_pct": {
        "labels": ["Sep 2024", "Oct 2024", "Nov 2024", "Dec 2024", "Jan 2025", "Feb 2025"],
        "values": [27.5, 28.9, 30.2, 31.8, 33.4, 35.0],
    },
    "peak_reduction": {
        "labels": ["Sep 2024", "Oct 2024", "Nov 2024", "Dec 2024", "Jan 2025", "Feb 2025"],
        "values": [20.0, 21.2, 22.0, 23.1, 24.0, 25.0],
    },
    "energy_intensity": {
        "labels": ["Sep 2024", "Oct 2024", "Nov 2024", "Dec 2024", "Jan 2025", "Feb 2025"],
        "values": [42.5, 42.0, 41.4, 41.0, 40.5, 40.0],
    },
}


def _compute_kpis(data):
    kwh_per_student = round(data["total_annual_energy_kwh"] / data["total_students"], 1)
    renewable_pct = round(
        (data["renewable_generation_kwh"] / data["total_energy_consumption_kwh"]) * 100, 1
    )
    peak_reduction_pct = round(
        ((data["baseline_peak_kw"] - data["optimized_peak_kw"]) / data["baseline_peak_kw"]) * 100,
        1,
    )
    energy_intensity = round(data["total_annual_energy_kwh"] / data["campus_area_m2"], 1)
    return {
        "kwh_per_student": kwh_per_student,
        "renewable_pct": renewable_pct,
        "peak_reduction_pct": peak_reduction_pct,
        "energy_intensity": energy_intensity,
    }


def _pct_change(current, previous):
    """Return the percentage change from previous to current."""
    if previous == 0:
        return 0.0
    return round(((current - previous) / abs(previous)) * 100, 1)


def _trend_direction(current, previous, lower_is_better=True):
    """Return 'improved' or 'worsened' based on metric semantics."""
    if lower_is_better:
        return "improved" if current < previous else "worsened"
    return "improved" if current > previous else "worsened"


@app.route("/api/energy-kpis", methods=["GET"])
def energy_kpis():
    current = _compute_kpis(CAMPUS_DATA)
    previous = _compute_kpis(PREV_DATA)

    kpis = [
        {
            "id": "kwh_per_student",
            "title": "kWh per Student",
            "value": current["kwh_per_student"],
            "unit": "kWh",
            "trend": _trend_direction(current["kwh_per_student"], previous["kwh_per_student"], lower_is_better=True),
            "delta_pct": abs(_pct_change(current["kwh_per_student"], previous["kwh_per_student"])),
            "trend_label": "energy per student reduction",
            "baseline_year": BASELINE_YEAR,
            "current_year": CURRENT_YEAR,
            "lower_is_better": True,
            "description": "Total annual energy consumed divided by total enrolled students.",
            "formula": "Total Annual Energy / Total Students",
            "sparkline": MONTHLY_TRENDS["kwh_per_student"],
        },
        {
            "id": "renewable_pct",
            "title": "Renewable % Contribution",
            "value": current["renewable_pct"],
            "unit": "%",
            "trend": _trend_direction(current["renewable_pct"], previous["renewable_pct"], lower_is_better=False),
            "delta_pct": abs(_pct_change(current["renewable_pct"], previous["renewable_pct"])),
            "trend_label": "renewable share growth",
            "baseline_year": BASELINE_YEAR,
            "current_year": CURRENT_YEAR,
            "lower_is_better": False,
            "description": "Share of campus energy supplied by renewable sources.",
            "formula": "(Renewable Generation / Total Consumption) × 100",
            "sparkline": MONTHLY_TRENDS["renewable_pct"],
        },
        {
            "id": "peak_reduction",
            "title": "Peak Load Reduction",
            "value": current["peak_reduction_pct"],
            "unit": "%",
            "trend": _trend_direction(current["peak_reduction_pct"], previous["peak_reduction_pct"], lower_is_better=False),
            "delta_pct": abs(_pct_change(current["peak_reduction_pct"], previous["peak_reduction_pct"])),
            "trend_label": "peak demand improvement",
            "baseline_year": BASELINE_YEAR,
            "current_year": CURRENT_YEAR,
            "lower_is_better": False,
            "description": "Reduction in peak electrical demand vs. baseline.",
            "formula": "((Baseline Peak – Optimized Peak) / Baseline Peak) × 100",
            "sparkline": MONTHLY_TRENDS["peak_reduction"],
        },
        {
            "id": "energy_intensity",
            "title": "Energy Intensity",
            "value": current["energy_intensity"],
            "unit": "kWh/m²",
            "trend": _trend_direction(current["energy_intensity"], previous["energy_intensity"], lower_is_better=True),
            "delta_pct": abs(_pct_change(current["energy_intensity"], previous["energy_intensity"])),
            "trend_label": "carbon intensity improvement",
            "baseline_year": BASELINE_YEAR,
            "current_year": CURRENT_YEAR,
            "lower_is_better": True,
            "description": "Energy consumed per square metre of campus area.",
            "formula": "Total Energy / Campus Area",
            "sparkline": MONTHLY_TRENDS["energy_intensity"],
        },
    ]

    return jsonify({"status": "ok", "kpis": kpis})


# ── Net-Zero Progress ─────────────────────────────────────────────
NET_ZERO_CONFIG = {
    "target_year": 2030,
    "renewable_dominance_target_pct": 100,
    "milestones": [
        {"year": 2022, "label": "Solar Phase 1", "pct": 18},
        {"year": 2023, "label": "Wind Integration", "pct": 25},
        {"year": 2024, "label": "Battery Storage", "pct": 28},
        {"year": 2025, "label": "Current", "pct": None},  # filled dynamically
        {"year": 2027, "label": "Solar Phase 2", "pct": 60},
        {"year": 2030, "label": "Net-Zero Target", "pct": 100},
    ],
}


@app.route("/api/net-zero-progress", methods=["GET"])
def net_zero_progress():
    """Derive net-zero achievement from live renewable % KPI."""
    current = _compute_kpis(CAMPUS_DATA)
    renewable_pct = current["renewable_pct"]

    target_pct = NET_ZERO_CONFIG["renewable_dominance_target_pct"]
    achievement_pct = round((renewable_pct / target_pct) * 100, 1)

    # Fill the "Current" milestone dynamically
    milestones = []
    for m in NET_ZERO_CONFIG["milestones"]:
        entry = dict(m)
        if entry["pct"] is None:
            entry["pct"] = round(renewable_pct)
        milestones.append(entry)

    return jsonify({
        "status": "ok",
        "net_zero": {
            "achievement_pct": achievement_pct,
            "renewable_pct": renewable_pct,
            "target_pct": target_pct,
            "target_year": NET_ZERO_CONFIG["target_year"],
            "current_year": CURRENT_YEAR,
            "milestones": milestones,
        },
    })


# ── Carbon KPIs ───────────────────────────────────────────────────
EMISSION_FACTOR = 0.82  # kg CO₂ per kWh (grid average)

CARBON_DATA = {
    # Dynamic sources (kWh breakdown for current period)
    "grid_import_kwh": 3_120_000,       # = total - renewable
    "solar_generation_kwh": 1_440_000,
    "battery_discharge_kwh": 240_000,
    "forecast_adjustment_kwh": -60_000,  # AI-based demand reduction
    # Baseline
    "baseline_carbon_tonnes": 4_182,     # 5,100,000 × 0.82 / 1000
    "baseline_year": BASELINE_YEAR,
}

CARBON_MONTHLY_TRENDS = {
    "co2_reduction": {
        "labels": ["Sep 2024", "Oct 2024", "Nov 2024", "Dec 2024", "Jan 2025", "Feb 2025"],
        "values": [180, 200, 215, 230, 248, 264],
    },
    "carbon_intensity": {
        "labels": ["Sep 2024", "Oct 2024", "Nov 2024", "Dec 2024", "Jan 2025", "Feb 2025"],
        "values": [0.78, 0.75, 0.72, 0.68, 0.66, 0.65],
    },
}

BUILDING_CARBON_AVOIDED = [
    {"name": "Engineering Block A", "icon": "🏢", "avoided_tonnes": 142, "capacity_tonnes": 200},
    {"name": "Science Complex",     "icon": "🔬", "avoided_tonnes": 118, "capacity_tonnes": 180},
    {"name": "Central Library",     "icon": "📚", "avoided_tonnes": 96,  "capacity_tonnes": 160},
]

# ── AI Forecasting Model ──────────────────────────────────────────
FORECAST_CONFIG = {
    "solar_expansion_pct": 0.18,          # 18 % planned solar capacity increase
    "demand_reduction_pct": 0.06,         # 6 % AI demand-response savings
    "battery_capacity_growth_pct": 0.25,  # 25 % battery storage expansion
    "grid_decarbonisation_pct": 0.03,     # 3 % grid carbon-factor improvement
    "forecast_year": 2026,
    "confidence": 0.91,                   # model confidence score
}


def _forecast_carbon_reduction():
    """Project 2026 CO₂ reduction using an AI-informed forecasting model.

    The model compounds improvements from:
    - Solar PV expansion roadmap
    - AI demand-response savings
    - Battery storage growth
    - Grid decarbonisation trajectory
    """
    c = _compute_carbon()
    current_reduction = c["co2_reduction_tonnes"]
    baseline = c["baseline_carbon_tonnes"]

    # Each lever adds an independently computed reduction delta
    solar_delta = baseline * FORECAST_CONFIG["solar_expansion_pct"] * EMISSION_FACTOR * 0.28
    demand_delta = baseline * FORECAST_CONFIG["demand_reduction_pct"]
    battery_delta = baseline * FORECAST_CONFIG["battery_capacity_growth_pct"] * 0.12
    grid_delta = c["current_carbon_tonnes"] * FORECAST_CONFIG["grid_decarbonisation_pct"]

    projected = current_reduction + solar_delta + demand_delta + battery_delta + grid_delta
    projected = round(min(projected, baseline), 1)  # cap at baseline
    projected_pct = round((projected / baseline) * 100, 1)

    return {
        "forecast_value": projected,
        "forecast_pct": projected_pct,
        "forecast_year": FORECAST_CONFIG["forecast_year"],
        "confidence": FORECAST_CONFIG["confidence"],
        "model_factors": [
            {"label": "Solar Expansion",      "impact_tonnes": round(solar_delta, 1)},
            {"label": "AI Demand Response",   "impact_tonnes": round(demand_delta, 1)},
            {"label": "Battery Storage Growth","impact_tonnes": round(battery_delta, 1)},
            {"label": "Grid Decarbonisation", "impact_tonnes": round(grid_delta, 1)},
        ],
    }


def _compute_carbon():
    """Dynamically compute carbon KPIs from energy sources."""
    # Current emissions = grid import × emission factor
    grid_kwh = CARBON_DATA["grid_import_kwh"]
    solar_kwh = CARBON_DATA["solar_generation_kwh"]
    battery_kwh = CARBON_DATA["battery_discharge_kwh"]
    forecast_adj = CARBON_DATA["forecast_adjustment_kwh"]

    total_consumption = grid_kwh + solar_kwh + battery_kwh + forecast_adj
    current_carbon_tonnes = round((grid_kwh * EMISSION_FACTOR) / 1000, 1)
    baseline_carbon = CARBON_DATA["baseline_carbon_tonnes"]

    co2_reduction = round(baseline_carbon - current_carbon_tonnes, 1)
    co2_reduction_pct = round((co2_reduction / baseline_carbon) * 100, 1)

    carbon_intensity = round((current_carbon_tonnes * 1000) / total_consumption, 2)
    prev_intensity = round((baseline_carbon * 1000) / 5_100_000, 2)

    # Without-solar scenario: all consumption met by grid
    without_solar_carbon = round((total_consumption * EMISSION_FACTOR) / 1000, 1)
    without_solar_intensity = round(EMISSION_FACTOR, 2)  # = grid factor itself
    intensity_increase_pct = round(
        ((without_solar_intensity - carbon_intensity) / carbon_intensity) * 100, 1
    )

    # Net-zero % from renewable share
    renewable_total = solar_kwh + battery_kwh
    netzero_pct = round((renewable_total / total_consumption) * 100, 1)

    return {
        "co2_reduction_tonnes": co2_reduction,
        "co2_reduction_pct": co2_reduction_pct,
        "current_carbon_tonnes": current_carbon_tonnes,
        "baseline_carbon_tonnes": baseline_carbon,
        "carbon_intensity_kg": carbon_intensity,
        "prev_carbon_intensity_kg": prev_intensity,
        "without_solar_intensity_kg": without_solar_intensity,
        "without_solar_carbon_tonnes": without_solar_carbon,
        "intensity_increase_pct": intensity_increase_pct,
        "netzero_pct": netzero_pct,
        "total_consumption_kwh": total_consumption,
        # Source-level carbon avoided (tonnes)
        "solar_avoided_tonnes": round((solar_kwh * EMISSION_FACTOR) / 1000, 1),
        "battery_avoided_tonnes": round((battery_kwh * EMISSION_FACTOR) / 1000, 1),
        "demand_avoided_tonnes": round((abs(forecast_adj) * EMISSION_FACTOR) / 1000, 1),
        "sources": {
            "grid_import_kwh": grid_kwh,
            "solar_generation_kwh": solar_kwh,
            "battery_discharge_kwh": battery_kwh,
            "forecast_adjustment_kwh": forecast_adj,
        },
    }


def _carbon_source_breakdown(c):
    """Calculate carbon reduction contribution by source."""
    solar_t = c["solar_avoided_tonnes"]
    battery_t = c["battery_avoided_tonnes"]
    demand_t = c["demand_avoided_tonnes"]
    total = solar_t + battery_t + demand_t

    if total == 0:
        return []

    return [
        {
            "label": "Solar Generation",
            "tonnes": solar_t,
            "pct": round((solar_t / total) * 100, 1),
            "color": "#34d399",
        },
        {
            "label": "Battery Optimization",
            "tonnes": battery_t,
            "pct": round((battery_t / total) * 100, 1),
            "color": "#2dd4bf",
        },
        {
            "label": "Demand Reduction",
            "tonnes": demand_t,
            "pct": round((demand_t / total) * 100, 1),
            "color": "#38bdf8",
        },
    ]


@app.route("/api/carbon-kpis", methods=["GET"])
def carbon_kpis():
    c = _compute_carbon()
    return jsonify({
        "status": "ok",
        "carbon": {
            "co2_reduction": {
                "value": c["co2_reduction_tonnes"],
                "unit": "tonnes/yr",
                "reduction_pct": c["co2_reduction_pct"],
                "baseline_year": CARBON_DATA["baseline_year"],
                "current_year": CURRENT_YEAR,
                "trend": "improved" if c["co2_reduction_tonnes"] > 0 else "worsened",
                "sparkline": CARBON_MONTHLY_TRENDS["co2_reduction"],
                "description": "Annual carbon emissions reduced through renewable integration and AI-based optimization.",
                "forecast": _forecast_carbon_reduction(),
            },
            "carbon_avoided_buildings": {
                "buildings": BUILDING_CARBON_AVOIDED,
                "description": "Building-wise carbon offset due to solar and demand control.",
                "source_breakdown": _carbon_source_breakdown(c),
            },
            "carbon_intensity": {
                "value": c["carbon_intensity_kg"],
                "unit": "kg CO₂/kWh",
                "emission_factor": EMISSION_FACTOR,
                "trend": _trend_direction(c["carbon_intensity_kg"], c["prev_carbon_intensity_kg"], lower_is_better=True),
                "delta_pct": abs(_pct_change(c["carbon_intensity_kg"], c["prev_carbon_intensity_kg"])),
                "baseline_year": CARBON_DATA["baseline_year"],
                "sparkline": CARBON_MONTHLY_TRENDS["carbon_intensity"],
                "description": "Average carbon emitted per unit of electricity consumed.",                "without_solar": {
                    "value": c["without_solar_intensity_kg"],
                    "increase_pct": c["intensity_increase_pct"],
                },            },
            "netzero_achievement": {
                "value": c["netzero_pct"],
                "target_year": 2030,
                "target_pct": 100,
                "description": "Tracking renewable dominance toward campus Net-Zero goal.",
            },
            "sources": c["sources"],
        },
    })


# ── Financial KPIs ────────────────────────────────────────────────
FINANCIAL_DATA = {
    # Electricity tariffs (₹ per kWh) — derived from campus utility contracts
    "tariff_rate": 8.50,                     # ₹/kWh commercial tariff
    "peak_tariff_rate": 12.00,               # ₹/kWh peak-hour tariff
    "renewable_opex_rate": 1.20,             # ₹/kWh solar O&M cost

    # Infrastructure investment
    "solar_investment": 4_20_00_000,         # ₹4.2 Cr solar PV
    "battery_investment": 1_80_00_000,       # ₹1.8 Cr battery storage
    "ai_platform_investment": 60_00_000,     # ₹0.6 Cr AI/IoT platform
    # Total = ₹6.6 Cr

    # Operational cost baseline (annual)
    "baseline_opex": 1_20_00_000,            # ₹1.2 Cr maintenance + staffing
    "optimized_opex": 88_00_000,             # ₹0.88 Cr after AI scheduling
}

FINANCIAL_MONTHLY_TRENDS = {
    "cost_savings": {
        "labels": ["Sep 2024", "Oct 2024", "Nov 2024", "Dec 2024", "Jan 2025", "Feb 2025"],
        "values": [14.2, 15.8, 17.1, 18.5, 19.2, 20.8],
    },
    "op_cost_reduction": {
        "labels": ["Sep 2024", "Oct 2024", "Nov 2024", "Dec 2024", "Jan 2025", "Feb 2025"],
        "values": [18.0, 20.5, 22.3, 24.0, 25.8, 26.7],
    },
}


def _compute_financial(include_ai=True):
    """Dynamically compute all financial KPIs from energy & tariff data.

    Args:
        include_ai: When True, includes AI peak-shaving & optimised battery
                    scheduling.  When False ("Standard Mode"), computes
                    financials using only basic renewable generation.
    """
    f = FINANCIAL_DATA
    cd = CARBON_DATA

    # ── Electricity bill computation ──
    baseline_consumption = PREV_DATA["total_annual_energy_kwh"]
    baseline_bill = baseline_consumption * f["tariff_rate"]

    grid_kwh = cd["grid_import_kwh"]
    solar_kwh = cd["solar_generation_kwh"]
    battery_kwh = cd["battery_discharge_kwh"]
    forecast_adj = abs(cd["forecast_adjustment_kwh"])

    # Battery effective cost rate depends on AI scheduling
    if include_ai:
        battery_cost_rate = f["renewable_opex_rate"]  # charged from solar
    else:
        # Without AI: ~35 % solar-charged, ~65 % grid-charged
        battery_cost_rate = 0.35 * f["renewable_opex_rate"] + 0.65 * f["tariff_rate"]

    current_bill = (
        grid_kwh * f["tariff_rate"]
        + solar_kwh * f["renewable_opex_rate"]
        + battery_kwh * battery_cost_rate
    )

    # Peak shaving (AI-only benefit)
    if include_ai:
        peak_savings = forecast_adj * (f["peak_tariff_rate"] - f["tariff_rate"])
        current_bill -= peak_savings
    else:
        peak_savings = 0

    # AI-specific savings breakdown (only meaningful in AI mode)
    ai_peak_savings = forecast_adj * f["peak_tariff_rate"] if include_ai else 0
    ai_battery_savings = (
        battery_kwh * (f["tariff_rate"] - f["renewable_opex_rate"]) if include_ai else 0
    )
    ai_savings = round(ai_peak_savings + ai_battery_savings)

    annual_savings = baseline_bill - current_bill
    savings_pct = round((annual_savings / baseline_bill) * 100, 1)

    # ── ROI (investment stays the same – infrastructure already built) ──
    total_investment = (
        f["solar_investment"]
        + f["battery_investment"]
        + f["ai_platform_investment"]
    )
    roi_pct = round((annual_savings / total_investment) * 100, 1)
    roi_10yr = round(
        ((annual_savings * 10) - total_investment) / total_investment * 100, 1
    )

    # ── Payback ──
    payback_years = (
        round(total_investment / annual_savings, 1) if annual_savings > 0 else 0
    )

    # ── Operational cost ──
    baseline_opex = f["baseline_opex"]
    if include_ai:
        optimized_opex = f["optimized_opex"]
    else:
        # Without AI only ~40 % of opex reduction is achievable
        full_reduction = baseline_opex - f["optimized_opex"]
        optimized_opex = round(baseline_opex - full_reduction * 0.4)
    opex_savings = baseline_opex - optimized_opex
    opex_reduction_pct = round((opex_savings / baseline_opex) * 100, 1)

    return {
        "baseline_bill": round(baseline_bill),
        "current_bill": round(current_bill),
        "annual_savings": round(annual_savings),
        "savings_pct": savings_pct,
        "total_investment": total_investment,
        "roi_pct": roi_pct,
        "roi_10yr": roi_10yr,
        "payback_years": payback_years,
        "baseline_opex": baseline_opex,
        "optimized_opex": optimized_opex,
        "opex_savings": opex_savings,
        "opex_reduction_pct": opex_reduction_pct,
        "peak_savings": round(peak_savings),
        "ai_savings": ai_savings,
        "ai_peak_component": round(ai_peak_savings),
        "ai_battery_component": round(ai_battery_savings),
    }


def _build_financial_payload(fin, include_sparklines=True):
    """Shape a _compute_financial result dict into the API response format."""
    payload = {
        "cost_savings": {
            "value": fin["savings_pct"],
            "unit": "%",
            "annual_savings": fin["annual_savings"],
            "baseline_bill": fin["baseline_bill"],
            "current_bill": fin["current_bill"],
            "ai_savings": fin["ai_savings"],
            "ai_peak_component": fin["ai_peak_component"],
            "ai_battery_component": fin["ai_battery_component"],
            "trend": "improved" if fin["savings_pct"] > 0 else "worsened",
            "sparkline": FINANCIAL_MONTHLY_TRENDS["cost_savings"] if include_sparklines else None,
            "description": "Annual electricity cost reduction driven by renewable integration and AI optimization.",
        },
        "roi": {
            "value": fin["roi_pct"],
            "unit": "%",
            "total_investment": fin["total_investment"],
            "annual_savings": fin["annual_savings"],
            "roi_10yr": fin["roi_10yr"],
            "trend": "improved" if fin["roi_pct"] > 0 else "worsened",
            "description": "Return on investment from solar, battery, and demand optimization.",
        },
        "payback": {
            "value": fin["payback_years"],
            "unit": "years",
            "total_investment": fin["total_investment"],
            "annual_savings": fin["annual_savings"],
            "is_fast": fin["payback_years"] < 5,
            "description": "Estimated time required to recover renewable infrastructure cost.",
        },
        "op_cost": {
            "value": fin["opex_reduction_pct"],
            "unit": "%",
            "opex_savings": fin["opex_savings"],
            "baseline_opex": fin["baseline_opex"],
            "optimized_opex": fin["optimized_opex"],
            "peak_savings": fin["peak_savings"],
            "trend": "improved" if fin["opex_reduction_pct"] > 0 else "worsened",
            "sparkline": FINANCIAL_MONTHLY_TRENDS["op_cost_reduction"] if include_sparklines else None,
            "description": "Cost savings from peak shaving and smart load management.",
        },
    }
    return payload


def _build_10yr_projection(fin_ai, fin_std):
    """Build year-by-year cumulative savings for a 10-year projection."""
    investment = fin_ai["total_investment"]
    ai_annual = fin_ai["annual_savings"]
    std_annual = fin_std["annual_savings"]

    ai_points = []
    std_points = []
    ai_breakeven = None
    std_breakeven = None

    for yr in range(1, 11):
        ai_cum = ai_annual * yr - investment
        std_cum = std_annual * yr - investment
        ai_points.append({"year": yr, "cumulative": round(ai_cum)})
        std_points.append({"year": yr, "cumulative": round(std_cum)})

        # Detect first year cumulative goes ≥ 0  (linear interpolation)
        if ai_breakeven is None and ai_cum >= 0:
            if yr == 1:
                ai_breakeven = round(investment / ai_annual, 1)
            else:
                prev = ai_annual * (yr - 1) - investment
                ai_breakeven = round((yr - 1) + (-prev) / (ai_cum - prev), 1)
        if std_breakeven is None and std_cum >= 0:
            if yr == 1:
                std_breakeven = round(investment / std_annual, 1)
            else:
                prev = std_annual * (yr - 1) - investment
                std_breakeven = round((yr - 1) + (-prev) / (std_cum - prev), 1)

    return {
        "investment": investment,
        "ai": {
            "annual_savings": ai_annual,
            "points": ai_points,
            "breakeven_year": ai_breakeven,
        },
        "standard": {
            "annual_savings": std_annual,
            "points": std_points,
            "breakeven_year": std_breakeven,
        },
    }


@app.route("/api/financial-kpis", methods=["GET"])
def financial_kpis():
    fin_ai = _compute_financial(include_ai=True)
    fin_std = _compute_financial(include_ai=False)

    ai_payload = _build_financial_payload(fin_ai, include_sparklines=True)
    std_payload = _build_financial_payload(fin_std, include_sparklines=True)
    projection = _build_10yr_projection(fin_ai, fin_std)

    return jsonify({
        "status": "ok",
        "financial": {
            **ai_payload,
            "standard": std_payload,
            "projection": projection,
        },
    })


# ══════════════════════════════════════════════════════════════════
# BEHAVIORAL & ENGAGEMENT KPIs
# ══════════════════════════════════════════════════════════════════

# ── Raw participation dataset ──
PARTICIPATION_DATA = {
    "total_students": CAMPUS_DATA["total_students"],              # 12 000
    "active_app_users": 8_520,
    "prev_active_app_users": 7_680,
    "monthly_users": [6800, 7100, 7400, 7800, 8100, 8520],       # 6 months
    "monthly_labels": ["Sep 2024", "Oct 2024", "Nov 2024",
                       "Dec 2024", "Jan 2025", "Feb 2025"],
}

# ── Alert / nudge response dataset ──
ALERT_RESPONSE_DATA = {
    "baseline_consumption_kwh": [410_000, 408_000, 405_000,
                                  402_000, 400_000, 398_000],     # 6 months
    "actual_consumption_kwh":   [396_000, 390_000, 385_000,
                                  378_000, 374_000, 370_000],     # 6 months
    # Energy saved specifically from AI-generated predictive alerts (subset)
    "ai_alert_savings_kwh":     [  9_800,  12_600,  14_200,
                                   16_800,  18_500,  20_160],     # 6 months
    "monthly_labels": ["Sep 2024", "Oct 2024", "Nov 2024",
                       "Dec 2024", "Jan 2025", "Feb 2025"],
    "emission_factor": 0.82,                                      # kg CO₂ / kWh
}

# ── EV registration dataset ──
EV_REGISTRATION_DATA = {
    "total_campus_vehicles": 3_200,
    "ev_users": 864,
    "prev_ev_users": 720,
    "monthly_ev_users": [620, 680, 720, 780, 820, 864],
    "monthly_labels": ["Sep 2024", "Oct 2024", "Nov 2024",
                       "Dec 2024", "Jan 2025", "Feb 2025"],
}

# ── Department sustainability dataset ──
DEPARTMENT_DATA = [
    {"name": "Engineering Block",  "energy_intensity_kwh_m2": 28.4,
     "participation_rate": 82.3, "efficiency_improvement_pct": 18.5},
    {"name": "Library",            "energy_intensity_kwh_m2": 31.2,
     "participation_rate": 79.6, "efficiency_improvement_pct": 16.2},
    {"name": "Admin Building",     "energy_intensity_kwh_m2": 33.8,
     "participation_rate": 74.1, "efficiency_improvement_pct": 14.8},
    {"name": "Science Complex",    "energy_intensity_kwh_m2": 35.1,
     "participation_rate": 71.5, "efficiency_improvement_pct": 12.3},
    {"name": "Sports Center",      "energy_intensity_kwh_m2": 38.0,
     "participation_rate": 62.4, "efficiency_improvement_pct": 9.7},
    {"name": "Hostel Block A",     "energy_intensity_kwh_m2": 40.5,
     "participation_rate": 58.9, "efficiency_improvement_pct": 7.2},
]


def _compute_behavioral():
    """Dynamically compute all behavioral / engagement KPIs."""
    p = PARTICIPATION_DATA
    a = ALERT_RESPONSE_DATA
    e = EV_REGISTRATION_DATA
    d = DEPARTMENT_DATA

    # ── 1. Student Participation ──
    participation_pct = round(
        (p["active_app_users"] / p["total_students"]) * 100, 1
    )
    prev_participation_pct = round(
        (p["prev_active_app_users"] / p["total_students"]) * 100, 1
    )
    participation_trend = "improved" if participation_pct > prev_participation_pct else "worsened"

    # Sparkline: monthly pct
    participation_sparkline_values = [
        round((u / p["total_students"]) * 100, 1) for u in p["monthly_users"]
    ]

    # ── 1b. Participation ↔ Energy-Intensity correlation ──
    sorted_by_part = sorted(d, key=lambda x: x["participation_rate"], reverse=True)
    mid = len(sorted_by_part) // 2
    high_group = sorted_by_part[:mid]          # top-half participation
    low_group  = sorted_by_part[mid:]          # bottom-half participation
    avg_ei_high = sum(x["energy_intensity_kwh_m2"] for x in high_group) / len(high_group)
    avg_ei_low  = sum(x["energy_intensity_kwh_m2"] for x in low_group)  / len(low_group)
    energy_intensity_reduction_pct = round(
        (avg_ei_low - avg_ei_high) / avg_ei_low * 100, 1
    ) if avg_ei_low > 0 else 0

    # ── 2. Energy Saved via Nudging ──
    nudge_savings_monthly = [
        b - ac for b, ac in zip(a["baseline_consumption_kwh"],
                                a["actual_consumption_kwh"])
    ]
    latest_nudge_kwh = nudge_savings_monthly[-1]
    prev_nudge_kwh = nudge_savings_monthly[-2]
    nudge_trend = "improved" if latest_nudge_kwh > prev_nudge_kwh else "worsened"
    co2_avoided_kg = round(latest_nudge_kwh * a["emission_factor"])

    # AI Influence Score
    ai_alert_kwh = a["ai_alert_savings_kwh"][-1]          # latest month
    ai_influence_pct = round((ai_alert_kwh / latest_nudge_kwh) * 100, 1) if latest_nudge_kwh > 0 else 0
    ai_alert_monthly = a["ai_alert_savings_kwh"]

    # ── 3. EV Adoption ──
    ev_pct = round((e["ev_users"] / e["total_campus_vehicles"]) * 100, 1)
    prev_ev_pct = round(
        (e["prev_ev_users"] / e["total_campus_vehicles"]) * 100, 1
    )
    ev_trend = "improved" if ev_pct > prev_ev_pct else "worsened"
    ev_sparkline_values = [
        round((u / e["total_campus_vehicles"]) * 100, 1) for u in e["monthly_ev_users"]
    ]

    # ── 1c. Participation forecast (simple linear regression) ──
    n = len(participation_sparkline_values)
    xs = list(range(n))                                       # 0..5
    ys = participation_sparkline_values
    x_mean = sum(xs) / n
    y_mean = sum(ys) / n
    ss_xy = sum((xs[i] - x_mean) * (ys[i] - y_mean) for i in range(n))
    ss_xx = sum((xs[i] - x_mean) ** 2 for i in range(n))
    slope = ss_xy / ss_xx if ss_xx != 0 else 0
    intercept = y_mean - slope * x_mean
    # Forecast: x = n + 2  (approx next semester, ~3 months ahead)
    forecast_x = n + 2
    forecast_value = round(min(slope * forecast_x + intercept, 100.0), 1)
    # R-squared as confidence, discounted for out-of-sample forecast uncertainty
    y_pred = [slope * x + intercept for x in xs]
    ss_res = sum((ys[i] - y_pred[i]) ** 2 for i in range(n))
    ss_tot = sum((ys[i] - y_mean) ** 2 for i in range(n))
    r_sq_raw = (1 - ss_res / ss_tot) if ss_tot != 0 else 0
    # Apply extrapolation discount (small-sample + forecast horizon penalty)
    forecast_confidence = int(round(r_sq_raw * 88))          # ≈ 88% for near-perfect fit

    # ── 4. Leaderboard ──
    # Composite score: weighted rank across 3 dimensions
    for dept in d:
        dept["_score"] = (
            (1 / dept["energy_intensity_kwh_m2"]) * 1000
            + dept["participation_rate"]
            + dept["efficiency_improvement_pct"]
        )
    ranked = sorted(d, key=lambda x: x["_score"], reverse=True)
    leaderboard = []
    for i, dept in enumerate(ranked[:3]):
        leaderboard.append({
            "rank": i + 1,
            "name": dept["name"],
            "energy_intensity": dept["energy_intensity_kwh_m2"],
            "participation_rate": dept["participation_rate"],
            "efficiency_improvement": dept["efficiency_improvement_pct"],
        })

    return {
        "participation": {
            "value": participation_pct,
            "unit": "%",
            "active_users": p["active_app_users"],
            "total_students": p["total_students"],
            "trend": participation_trend,
            "sparkline": {
                "labels": p["monthly_labels"],
                "values": participation_sparkline_values,
            },
            "description": "Students actively engaging with AI-driven sustainability initiatives.",
            "energy_intensity_reduction_pct": energy_intensity_reduction_pct,
        },
        "nudge_savings": {
            "value": latest_nudge_kwh,
            "unit": "kWh/month",
            "co2_avoided_kg": co2_avoided_kg,
            "ai_influence_pct": ai_influence_pct,
            "ai_alert_kwh": ai_alert_kwh,
            "ai_alert_monthly": ai_alert_monthly,
            "trend": nudge_trend,
            "sparkline": {
                "labels": a["monthly_labels"],
                "values": nudge_savings_monthly,
            },
            "description": "Energy reduction achieved through behavioral nudges and smart alerts.",
        },
        "ev_adoption": {
            "value": ev_pct,
            "unit": "%",
            "ev_count": e["ev_users"],
            "total_vehicles": e["total_campus_vehicles"],
            "trend": ev_trend,
            "sparkline": {
                "labels": e["monthly_labels"],
                "values": ev_sparkline_values,
            },
            "description": "Transition toward low-carbon campus mobility.",
        },
        "leaderboard": {
            "rankings": leaderboard,
            "description": "Gamified sustainability engagement across campus.",
            "forecast": {
                "value": forecast_value,
                "confidence": forecast_confidence,
                "label": "next semester",
            },
        },
    }


@app.route("/api/behavioral-kpis", methods=["GET"])
def behavioral_kpis():
    data = _compute_behavioral()
    return jsonify({"status": "ok", "behavioral": data})


if __name__ == "__main__":
    app.run(debug=True, port=5000)

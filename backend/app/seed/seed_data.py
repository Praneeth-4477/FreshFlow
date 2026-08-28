from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.core.database import Base, SessionLocal, engine
from app.models import (
    AgentState,
    AIDecision,
    Alert,
    AlternativeAction,
    DecisionFactor,
    DemandForecast,
    DemandHistory,
    FoodBatch,
    ImpactMetric,
    Inventory,
    InventoryEvent,
    Location,
    Product,
    TransportRoute,
)


def seed_database(db: Session):
    # Ensure tables exist
    Base.metadata.create_all(bind=engine)

    # Check if already seeded
    if db.query(Location).count() > 0:
        print("Database already seeded. Skipping.")
        return

    print("Seeding FreshFlow AI database...")

    # 1. Locations
    locations = [
        Location(id="loc-blr", name="Bangalore Distribution Center", location_type="DISTRIBUTION_CENTER", city="Bangalore", latitude=12.9716, longitude=77.5946, capacity=10000, status="WATCH"),
        Location(id="loc-vel", name="Vellore Store", location_type="STORE", city="Vellore", latitude=12.9165, longitude=79.1325, capacity=2000, status="CRITICAL"),
        Location(id="loc-maa", name="Chennai Central Warehouse", location_type="WAREHOUSE", city="Chennai", latitude=13.0827, longitude=80.2707, capacity=8000, status="WATCH"),
        Location(id="loc-hyd", name="Hyderabad Distribution Center", location_type="DISTRIBUTION_CENTER", city="Hyderabad", latitude=17.3850, longitude=78.4867, capacity=12000, status="HEALTHY"),
        Location(id="loc-cbe", name="Coimbatore Store", location_type="STORE", city="Coimbatore", latitude=11.0168, longitude=76.9558, capacity=2500, status="HEALTHY"),
        Location(id="loc-pny", name="Pondicherry Store", location_type="STORE", city="Pondicherry", latitude=11.9416, longitude=79.8083, capacity=1800, status="WATCH")
    ]
    db.add_all(locations)
    db.flush()

    # 2. Products
    products = [
        Product(id="prod-milk", sku="MILK-1L", name="Fresh Milk 1L", category="Dairy", unit="units", base_price=60.0, default_shelf_life_hours=72, temperature_sensitive=True, required_temperature=4.0),
        Product(id="prod-yogurt", sku="YOG-400G", name="Greek Yogurt 400g", category="Dairy", unit="units", base_price=80.0, default_shelf_life_hours=120, temperature_sensitive=True, required_temperature=4.0),
        Product(id="prod-bread", sku="BRD-400G", name="Artisan Bread 400g", category="Bakery", unit="units", base_price=50.0, default_shelf_life_hours=48, temperature_sensitive=False),
        Product(id="prod-apples", sku="APP-1KG", name="Organic Apples 1kg", category="Produce", unit="bags", base_price=160.0, default_shelf_life_hours=168, temperature_sensitive=False),
        Product(id="prod-rice", sku="RIC-5KG", name="Basmati Rice 5kg", category="Grains", unit="bags", base_price=480.0, default_shelf_life_hours=2160, temperature_sensitive=False),
        Product(id="prod-cheese", sku="CHE-200G", name="Cottage Cheese 200g", category="Dairy", unit="units", base_price=95.0, default_shelf_life_hours=96, temperature_sensitive=True, required_temperature=4.0),
        Product(id="prod-paneer", sku="PAN-200G", name="Fresh Paneer 200g", category="Dairy", unit="units", base_price=110.0, default_shelf_life_hours=72, temperature_sensitive=True),
        Product(id="prod-tomatoes", sku="TOM-1KG", name="Fresh Tomatoes 1kg", category="Produce", unit="bags", base_price=40.0, default_shelf_life_hours=96, temperature_sensitive=False),
        Product(id="prod-bananas", sku="BAN-1DOZ", name="Robusta Bananas 1 Dozen", category="Produce", unit="bunches", base_price=60.0, default_shelf_life_hours=72, temperature_sensitive=False),
        Product(id="prod-juice", sku="JUC-1L", name="Fresh Orange Juice 1L", category="Beverages", unit="bottles", base_price=120.0, default_shelf_life_hours=96, temperature_sensitive=True)
    ]
    db.add_all(products)
    db.flush()

    now = datetime.now(timezone.utc)

    # 3. CRITICAL DEMO FOOD BATCHES
    # Bangalore Milk surplus (800 units, 18h remaining shelf life)
    b_blr = FoodBatch(
        id="batch-milk-blr",
        batch_code="MILK-4821",
        product_id="prod-milk",
        location_id="loc-blr",
        origin="Bangalore Dairy Farm",
        quantity=800,
        unit_price=60.0,
        production_time=now - timedelta(hours=54),
        expiry_time=now + timedelta(hours=18),
        status="AVAILABLE"
    )
    # Vellore Milk deficit (100 units, 18h remaining shelf life)
    b_vel = FoodBatch(
        id="batch-milk-vel",
        batch_code="MILK-4820",
        product_id="prod-milk",
        location_id="loc-vel",
        origin="Bangalore Dairy Farm",
        quantity=100,
        unit_price=60.0,
        production_time=now - timedelta(hours=54),
        expiry_time=now + timedelta(hours=18),
        status="AVAILABLE"
    )
    # Bangalore Yogurt
    b_yog = FoodBatch(
        id="batch-yog-blr",
        batch_code="YOG-9921",
        product_id="prod-yogurt",
        location_id="loc-blr",
        origin="Nandi Dairy Plant",
        quantity=650,
        unit_price=80.0,
        production_time=now - timedelta(hours=106),
        expiry_time=now + timedelta(hours=14),
        status="AVAILABLE"
    )

    batches = [b_blr, b_vel, b_yog]

    # Add 47 more batches across locations to reach 50+
    for i in range(1, 48):
        loc = locations[i % len(locations)]
        prod = products[i % len(products)]
        fb = FoodBatch(
            id=f"batch-gen-{i}",
            batch_code=f"{prod.sku[:3]}-{1000 + i}",
            product_id=prod.id,
            location_id=loc.id,
            origin=f"{loc.city} Regional Supplier",
            quantity=150 + (i * 20),
            unit_price=prod.base_price,
            production_time=now - timedelta(days=2),
            expiry_time=now + timedelta(days=4 + (i % 5)),
            status="AVAILABLE"
        )
        batches.append(fb)

    db.add_all(batches)
    db.flush()

    # 4. Inventory Current State & Ledger Events
    for b in batches:
        inv = Inventory(
            product_id=b.product_id,
            location_id=b.location_id,
            available_quantity=b.quantity,
            reserved_quantity=0,
            safety_stock=50
        )
        db.add(inv)

        evt = InventoryEvent(
            batch_id=b.id,
            product_id=b.product_id,
            location_id=b.location_id,
            event_type="RECEIVED",
            quantity_change=b.quantity,
            reason="Initial Batch Receiving"
        )
        db.add(evt)

    # 5. Transport Routes (30+ routes)
    routes = [
        TransportRoute(id="rt-blr-vel", source_location_id="loc-blr", destination_location_id="loc-vel", distance_km=212.0, estimated_transport_hours=6.5, transport_cost=4200.0, vehicle_capacity=1000, status="AVAILABLE"),
        TransportRoute(id="rt-hyd-vel", source_location_id="loc-hyd", destination_location_id="loc-vel", distance_km=575.0, estimated_transport_hours=11.5, transport_cost=8900.0, vehicle_capacity=1000, status="AVAILABLE"),
        TransportRoute(id="rt-cbe-vel", source_location_id="loc-cbe", destination_location_id="loc-vel", distance_km=380.0, estimated_transport_hours=7.8, transport_cost=5600.0, vehicle_capacity=1000, status="AVAILABLE"),
        TransportRoute(id="rt-blr-cbe", source_location_id="loc-blr", destination_location_id="loc-cbe", distance_km=365.0, estimated_transport_hours=7.2, transport_cost=5200.0, vehicle_capacity=1000, status="AVAILABLE"),
        TransportRoute(id="rt-maa-pny", source_location_id="loc-maa", destination_location_id="loc-pny", distance_km=150.0, estimated_transport_hours=3.2, transport_cost=2800.0, vehicle_capacity=1000, status="AVAILABLE")
    ]
    # Add matrix routes between remaining locations
    for i, src in enumerate(locations):
        for j, dest in enumerate(locations):
            if i != j and not any(r.source_location_id == src.id and r.destination_location_id == dest.id for r in routes):
                dist = 100.0 + (i + j) * 45.0
                hours = round(dist / 45.0, 1)
                routes.append(TransportRoute(
                    id=f"rt-{src.id}-{dest.id}",
                    source_location_id=src.id,
                    destination_location_id=dest.id,
                    distance_km=dist,
                    estimated_transport_hours=hours,
                    transport_cost=round(dist * 20.0, 2),
                    status="AVAILABLE"
                ))

    db.add_all(routes)

    # 6. Demand History & Forecasts (100+ records)
    for loc in locations:
        for prod in products:
            demand_val = 300 if loc.city == "Vellore" and prod.id == "prod-milk" else (150 if loc.city == "Bangalore" else 100)
            for day in range(7):
                d_date = (now - timedelta(days=day)).strftime("%Y-%m-%d")
                dh = DemandHistory(
                    product_id=prod.id,
                    location_id=loc.id,
                    date=d_date,
                    quantity_sold=int(demand_val * (0.9 + (day % 3) * 0.1)),
                    source="POS"
                )
                db.add(dh)

            df_cast = DemandForecast(
                product_id=prod.id,
                location_id=loc.id,
                predicted_daily_demand=float(demand_val),
                confidence=92.0,
                method="MOVING_AVERAGE"
            )
            db.add(df_cast)

    # 7. Initial AI Decisions
    dec1 = AIDecision(
        id="dec-1",
        product_id="prod-milk",
        batch_id="batch-milk-blr",
        source_location_id="loc-blr",
        destination_location_id="loc-vel",
        action="REDISTRIBUTE",
        quantity=600,
        urgency_score=94.0,
        wastage_risk=87.0,
        stockout_risk=94.0,
        confidence=94.0,
        overall_score=91.0,
        reason="Prevent imminent Vellore stockout (0.33 days of supply) and utilize Bangalore surplus batch expiring in 18h.",
        summary="Vellore is projected to stock out in approximately 8 hours. Bangalore currently has 800 surplus units with 18 hours of shelf life remaining. Transportation takes approximately 6.5 hours, making redistribution preferable to emergency procurement.",
        predicted_outcome="Redistributing 600 units reduces waste from 620 to 40 units and stockout risk from 96% to 4%.",
        status="PENDING_APPROVAL",
        requires_approval=True,
        stale_data_issue=True
    )
    db.add(dec1)
    db.flush()

    # Decision factors & alternatives
    factors = [
        DecisionFactor(decision_id="dec-1", factor_name="Shelf life risk", score=87.0, weight=1.0, reason="Batch has 18 hours left before expiration"),
        DecisionFactor(decision_id="dec-1", factor_name="Demand urgency", score=94.0, weight=1.0, reason="Vellore stockout projected in 8 hours"),
        DecisionFactor(decision_id="dec-1", factor_name="Transport feasibility", score=82.0, weight=1.0, reason="6.5h route leaves 11.5h buffer"),
        DecisionFactor(decision_id="dec-1", factor_name="Surplus availability", score=96.0, weight=1.0, reason="Bangalore has 800 surplus units"),
        DecisionFactor(decision_id="dec-1", factor_name="Economic benefit", score=88.0, weight=1.0, reason="Recover ₹36,000 potential loss")
    ]
    db.add_all(factors)

    alts = [
        AlternativeAction(decision_id="dec-1", option_key="A", action="HOLD", title="Option A: Do Nothing", expected_waste=620, stockout_risk=96.0, cost_impact=31000.0, is_ai_selected=False, reason="Results in 620 spoiled units in Bangalore and total stockout in Vellore."),
        AlternativeAction(decision_id="dec-1", option_key="B", action="REORDER", title="Option B: Emergency Reorder", expected_waste=420, stockout_risk=10.0, cost_impact=18500.0, is_ai_selected=False, reason="High procurement cost and does not resolve existing Bangalore surplus."),
        AlternativeAction(decision_id="dec-1", option_key="C", action="REDISTRIBUTE", title="Option C: Redistribute 600 Units", expected_waste=40, stockout_risk=4.0, cost_impact=4200.0, is_ai_selected=True, reason="Best combined score across waste, cost, stockout risk and transport feasibility.")
    ]
    db.add_all(alts)

    # 8. Agents
    agents = [
        AgentState(id="agent-master", name="Decision Orchestrator", role="Master Orchestrator", status="ACTIVE", confidence=96.0, current_task="Synthesizing multi-agent inputs for Vellore milk redistribution"),
        AgentState(id="agent-demand", name="Demand Forecast Agent", role="Demand Prediction", status="ACTIVE", confidence=92.0, current_task="Evaluating weekend demand velocity spike in Vellore (+40%)"),
        AgentState(id="agent-inventory", name="Inventory Analysis Agent", role="Stock Monitoring", status="ACTIVE", confidence=95.0, current_task="Tracking 620 surplus milk units across 6 regional nodes"),
        AgentState(id="agent-shelflife", name="Shelf-Life Agent", role="Expiry & Freshness", status="ACTIVE", confidence=98.0, current_task="Monitoring batch #MILK-4821 freshness decay curve"),
        AgentState(id="agent-logistics", name="Logistics Agent", role="Route & Transport", status="EVALUATING", confidence=91.0, current_task="Evaluating 18 regional routes for cold-chain transit time"),
        AgentState(id="agent-pricing", name="Pricing Agent", role="Dynamic Markdown", status="IDLE", confidence=89.0, current_task="Calculating elasticity curves for yogurt batches"),
        AgentState(id="agent-procurement", name="Procurement Agent", role="Supplier Reorder", status="IDLE", confidence=94.0, current_task="Checking safety stock thresholds for staple grains"),
        AgentState(id="agent-risk", name="Risk Agent", role="Disruption Guard", status="ACTIVE", confidence=97.0, current_task="Evaluating weather and traffic disruption probabilities on NH-44")
    ]
    db.add_all(agents)

    # 9. Alerts & Impact Metrics
    alert1 = Alert(id="alt-1", severity="CRITICAL", title="Imminent Stockout Risk in Vellore Store", description="Vellore Milk stock is down to 100 units with 300 units/day demand. Stockout predicted in ~8 hours.", location_id="loc-vel", product_id="prod-milk", decision_id="dec-1", acknowledged=False)
    alert2 = Alert(id="alt-2", severity="HIGH", title="Short Shelf Life Alert - Bangalore Depot", description="Bangalore Yogurt batch #YOG-9921 has 14 hours shelf life remaining with 650 units unsold.", location_id="loc-blr", product_id="prod-yogurt", acknowledged=False)
    db.add_all([alert1, alert2])

    impact = ImpactMetric(
        id="impact-main",
        food_waste_prevented_kg=12480.0,
        cost_saved_inr=482000.0,
        stockouts_prevented=37,
        revenue_recovered_discounts_inr=184000.0,
        unnecessary_shipments_avoided=127,
        co2_emissions_avoided_kg=9200.0,
        ai_impact_score=94.0
    )
    db.add(impact)

    db.commit()
    print("Database seeding completed successfully.")

if __name__ == "__main__":
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()

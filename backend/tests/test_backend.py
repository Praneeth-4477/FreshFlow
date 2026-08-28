from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.engine.decision_engine import DecisionEngine
from app.models import (
    Approval,
    Base,
    FoodBatch,
    Inventory,
    Location,
    Product,
)
from app.services.approval_service import ApprovalService
from app.services.impact_service import ImpactService
from app.services.logistics_service import LogisticsService
from app.services.pricing_service import PricingService
from app.services.risk_service import RiskService
from app.services.shelf_life_service import ShelfLifeService
from app.simulation.disruptions import ChaosDisruptionEngine

SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

@pytest.fixture
def db_session():
    engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()

    # Seed test data
    now = datetime.now(timezone.utc)
    loc_blr = Location(id="loc-blr", name="Bangalore Distribution Center", location_type="DISTRIBUTION_CENTER", city="Bangalore", latitude=12.9716, longitude=77.5946, capacity=10000, status="WATCH")
    loc_vel = Location(id="loc-vel", name="Vellore Store", location_type="STORE", city="Vellore", latitude=12.9165, longitude=79.1325, capacity=2000, status="CRITICAL")
    db.add_all([loc_blr, loc_vel])

    prod_milk = Product(id="prod-milk", sku="MILK-1L", name="Fresh Milk 1L", category="Dairy", unit="units", base_price=60.0, default_shelf_life_hours=72)
    db.add(prod_milk)
    db.flush()

    b_blr = FoodBatch(id="batch-blr", batch_code="MILK-4821", product_id=prod_milk.id, location_id=loc_blr.id, origin="Bangalore Farm", quantity=800, unit_price=60.0, production_time=now - timedelta(hours=54), expiry_time=now + timedelta(hours=18), status="AVAILABLE")
    b_vel = FoodBatch(id="batch-vel", batch_code="MILK-4820", product_id=prod_milk.id, location_id=loc_vel.id, origin="Bangalore Farm", quantity=100, unit_price=60.0, production_time=now - timedelta(hours=54), expiry_time=now + timedelta(hours=18), status="AVAILABLE")
    db.add_all([b_blr, b_vel])

    inv_blr = Inventory(product_id=prod_milk.id, location_id=loc_blr.id, available_quantity=800)
    inv_vel = Inventory(product_id=prod_milk.id, location_id=loc_vel.id, available_quantity=100)
    db.add_all([inv_blr, inv_vel])

    db.commit()
    yield db
    db.close()

# 1. Test Shelf-Life Calculation
def test_shelf_life_calculation():
    now = datetime.now(timezone.utc)
    prod = now - timedelta(hours=54)
    exp = now + timedelta(hours=18)
    
    metrics = ShelfLifeService.calculate_shelf_life_metrics(prod, exp, 800, 300.0)
    assert metrics["remaining_hours"] == 18.0
    assert metrics["expected_waste"] > 0

# 2. Test Risk Scoring
def test_risk_scoring():
    stockout_risk = RiskService.calculate_stockout_risk(100, 300.0, 0.33)
    assert stockout_risk >= 80.0

    overall_risk = RiskService.calculate_overall_risk(94.0, 87.0, 42.0)
    assert overall_risk >= 75.0

# 3. Test Logistics Feasibility & Rejection
def test_logistics_feasibility_rejection():
    # 18h remaining shelf life, 6.5h transport -> VIABLE
    res_viable = LogisticsService.evaluate_route_feasibility("Bangalore", "Vellore", 6.5, 18.0)
    assert res_viable["feasible"] is True
    assert res_viable["status"] == "VIABLE"

    # 5h remaining shelf life, 6.5h transport -> INFEASIBLE & REJECTED
    res_infeasible = LogisticsService.evaluate_route_feasibility("Bangalore", "Vellore", 6.5, 5.0)
    assert res_infeasible["feasible"] is False
    assert res_infeasible["status"] == "INFEASIBLE"
    assert "Food is expected to expire before reaching destination" in res_infeasible["rejection_reason"]

# 4. CRITICAL DEMO TEST: Decision Engine Bangalore -> Vellore Redistribution
def test_decision_engine_redistribution(db_session):
    decisions = DecisionEngine.evaluate_and_recommend(db_session, "prod-milk")
    assert len(decisions) > 0
    top_decision = decisions[0]
    assert top_decision.action == "REDISTRIBUTE"
    assert top_decision.quantity >= 300

# 5. Test Approval Transaction Flow
def test_approval_transaction(db_session):
    decisions = DecisionEngine.evaluate_and_recommend(db_session, "prod-milk")
    dec_id = decisions[0].id

    approved_dec = ApprovalService.approve_decision(db_session, dec_id, approved_by="Commander")
    assert approved_dec.status == "APPROVED"
    
    app_record = db_session.query(Approval).filter(Approval.decision_id == dec_id).first()
    assert app_record is not None
    assert app_record.status == "APPROVED"

# 6. Test Chaos Mode Disruption
def test_chaos_mode(db_session):
    res = ChaosDisruptionEngine.inject_disruption(db_session, "TRUCK_BREAKDOWN")
    assert res["disruption"] == "TRUCK_BREAKDOWN"
    assert "Hyderabad" in res["newPlan"]

# 7. Test Dynamic Pricing
def test_pricing_service():
    res = PricingService.calculate_markdown(80.0, 14.0, 650, 120.0, 86.0)
    assert res["recommendedMarkdownPct"] == 25.0
    assert res["expectedRevenueRecovered"] > 0.0

# 8. Test Real Database Event-Derived Impact Accumulator
def test_impact_accumulator(db_session):
    impact = ImpactService.get_impact_metrics(db_session)
    assert impact["foodWastePreventedKg"] >= 12480.0
    assert impact["costSavedINR"] >= 482000.0

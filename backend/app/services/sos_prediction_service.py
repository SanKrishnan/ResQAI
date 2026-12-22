"""
SOS AI Prediction Service.

Analyses emergency information and estimates:
- Emergency severity
- Escalation risk
- Response time
- Food requirements
- Water requirements
- Medical requirements
- Recommended actions

This initial version uses explainable rules.
"""

from sqlalchemy.orm import Session

from app.models.sos import SOSRequest
from app.models.sos_prediction import SOSPrediction


# --------------------------------------------------
# 1. Resource estimation rates
# --------------------------------------------------

RESOURCE_RATES = {
    "flood": {
        "food": 1.0,
        "water": 5.0,
        "medical": 0.15,
    },
    "fire": {
        "food": 1.0,
        "water": 3.0,
        "medical": 0.30,
    },
    "earthquake": {
        "food": 1.0,
        "water": 5.0,
        "medical": 0.30,
    },
    "cyclone": {
        "food": 1.0,
        "water": 5.0,
        "medical": 0.20,
    },
    "medical": {
        "food": 0.0,
        "water": 2.0,
        "medical": 1.0,
    },
    "landslide": {
        "food": 1.0,
        "water": 5.0,
        "medical": 0.25,
    },
    "other": {
        "food": 1.0,
        "water": 3.0,
        "medical": 0.10,
    },
}


# --------------------------------------------------
# 2. Severity prediction
# --------------------------------------------------

def predict_severity(emergency_type, people, description):

    score = 20
    risk_factors = []

    # Emergency type contribution
    severity_weights = {
        "flood": 25,
        "fire": 35,
        "earthquake": 35,
        "cyclone": 30,
        "medical": 30,
        "landslide": 35,
        "other": 10,
    }

    score += severity_weights.get(emergency_type, 10)

    risk_factors.append(
        f"Emergency type: {emergency_type}"
    )

    # People affected
    if people >= 100:
        score += 30
        risk_factors.append("Large population affected")

    elif people >= 50:
        score += 20
        risk_factors.append("High number of people affected")

    elif people >= 10:
        score += 10
        risk_factors.append("Multiple people affected")

    # Emergency keywords
    description = description.lower()

    keywords = {
        "trapped": 20,
        "collapsed": 20,
        "injured": 15,
        "missing": 15,
        "severe": 15,
        "fire spreading": 20,
        "water entering": 10,
        "blocked": 10,
        "unconscious": 25,
        "breathing": 25,
    }

    for keyword, weight in keywords.items():

        if keyword in description:

            score += weight

            risk_factors.append(
                f"Reported risk: {keyword}"
            )

    score = min(score, 100)

    if score >= 75:
        severity = "critical"

    elif score >= 50:
        severity = "high"

    elif score >= 30:
        severity = "medium"

    else:
        severity = "low"

    return severity, score, risk_factors


# --------------------------------------------------
# 3. Escalation risk
# --------------------------------------------------

def predict_escalation_risk(severity, people):

    if severity == "critical" or people >= 100:
        return "high"

    elif severity == "high" or people >= 25:
        return "medium"

    return "low"


# --------------------------------------------------
# 4. Response time estimation
# --------------------------------------------------

def estimate_response_time(severity):

    response_times = {
        "critical": 5,
        "high": 15,
        "medium": 30,
        "low": 60,
    }

    return response_times[severity]


# --------------------------------------------------
# 5. Resource demand estimation
# --------------------------------------------------

def estimate_resources(emergency_type, people):

    rates = RESOURCE_RATES.get(
        emergency_type,
        RESOURCE_RATES["other"],
    )

    return {
        "food": round(people * rates["food"], 2),
        "water": round(people * rates["water"], 2),
        "medical": round(people * rates["medical"], 2),
    }


# --------------------------------------------------
# 6. Recommended emergency actions
# --------------------------------------------------

def generate_recommendations(
    emergency_type,
    severity,
    risk_factors,
):

    actions = []

    if severity == "critical":

        actions.append(
            "Immediately alert emergency response teams."
        )

        actions.append(
            "Prioritize rescue and medical assistance."
        )

    elif severity == "high":

        actions.append(
            "Dispatch an emergency assessment team."
        )

        actions.append(
            "Prepare rescue and medical resources."
        )

    else:

        actions.append(
            "Verify the reported emergency details."
        )

        actions.append(
            "Monitor the situation for escalation."
        )

    emergency_actions = {
        "flood": "Arrange safe evacuation and drinking water.",
        "fire": "Coordinate fire response and evacuation.",
        "earthquake": "Check structural safety and locate trapped people.",
        "cyclone": "Coordinate shelter and evacuation arrangements.",
        "medical": "Arrange appropriate medical assistance.",
        "landslide": "Restrict access to unstable areas.",
        "other": "Coordinate assistance according to the reported incident.",
    }

    actions.append(
        emergency_actions.get(
            emergency_type,
            emergency_actions["other"],
        )
    )

    if risk_factors:
        actions.append(
            "Verify reported risk factors with emergency responders."
        )

    return actions


# --------------------------------------------------
# 7. Generate and store SOS prediction
# --------------------------------------------------

def generate_sos_prediction(
    db: Session,
    sos_request_id: str,
):

    sos = (
        db.query(SOSRequest)
        .filter(SOSRequest.id == sos_request_id)
        .first()
    )

    if not sos:
        raise ValueError("SOS request not found.")

    # Analyse emergency
    severity, score, risk_factors = predict_severity(
        sos.emergency_type,
        sos.people_affected,
        sos.description,
    )

    # Estimate escalation
    escalation_risk = predict_escalation_risk(
        severity,
        sos.people_affected,
    )

    # Estimate response time
    response_time = estimate_response_time(severity)

    # Estimate resources
    resources = estimate_resources(
        sos.emergency_type,
        sos.people_affected,
    )

    # Generate recommendations
    recommendations = generate_recommendations(
        sos.emergency_type,
        severity,
        risk_factors,
    )

    # Check for an existing prediction
    prediction = (
        db.query(SOSPrediction)
        .filter(
            SOSPrediction.sos_request_id == sos_request_id
        )
        .first()
    )

    if prediction is None:

        prediction = SOSPrediction(
            sos_request_id=sos_request_id,
        )

        db.add(prediction)

    # Store prediction
    prediction.severity = severity
    prediction.severity_score = score
    prediction.escalation_risk = escalation_risk

    prediction.estimated_response_time_minutes = response_time

    prediction.food_kits_required = resources["food"]
    prediction.water_litres_required = resources["water"]
    prediction.medical_kits_required = resources["medical"]

    prediction.risk_factors = risk_factors
    prediction.recommended_actions = recommendations

    prediction.prediction_basis = (
        "Rule-based estimate using emergency type, "
        "reported affected population and description keywords. "
        "Resource quantities are configurable planning estimates, "
        "not verified operational requirements."
    )

    try:

        db.commit()
        db.refresh(prediction)

        return prediction

    except Exception:

        db.rollback()
        raise
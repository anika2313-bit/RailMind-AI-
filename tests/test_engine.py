from backend.engine import simulate

def test_simulation_produces_ripple():
    trains = [
        {"id":"A","name":"A","origin":"Chennai","destination":"Bengaluru","section":"S-01","delay":2,"priority":"Express","status":"On Time"},
        {"id":"B","name":"B","origin":"Chennai","destination":"Villupuram","section":"S-01","delay":4,"priority":"Passenger","status":"Minor Delay"},
    ]
    out = simulate(trains,"A",10,"delay")
    assert out["affected_train"]["delay"] == 12
    assert out["ripple"]
    assert out["recommendation"]["confidence"] > 0

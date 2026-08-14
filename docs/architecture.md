# Architecture

```text
Indian-style network view
        │
        ▼
Train / section state ────────┐
        │                     │
        ▼                     │
  Ripple predictor             │
        │                     │
        ▼                     ▼
Conflict radar  ───────► Recommendation engine
                              │
                              ▼
                    Explainable action
                              │
                              ▼
                     Human controller
                              │
                              ▼
                          Approve
```

The key design choice is **decision support rather than autonomous control**. The prototype makes the predicted consequence visible before an action is approved.

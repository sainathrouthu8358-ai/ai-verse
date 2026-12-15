---
description: Understand how a model is fitted to data, how its quality is measured, and why you must judge it on data it has never seen.
difficulty: intermediate
keywords: training, evaluation, loss function, fit, predict, validation, cross-validation, scikit-learn
related: machine-learning/training-and-testing-data, machine-learning/evaluation-metrics, machine-learning/overfitting-and-underfitting, machine-learning/supervised-learning
---

## Introduction

Think of a student preparing for an exam. They study practice questions (training), then sit a real exam with new questions (evaluation). If you only graded them on the practice questions they memorized, you would learn nothing about how well they understand the subject. Machine learning works the same way: **training** is the studying, **evaluation** is the honest exam.

## Simple Definition

> **Training** is the process of adjusting a model's internal numbers (its **parameters**) so its predictions match the known answers in your data. **Evaluation** is measuring how good those predictions are on data the model did not train on.

## Why Is It Important?

A model that looks great on its own training data may fail badly in the real world. Proper evaluation is the only way to know whether a model is useful, to compare two models fairly, and to decide whether it is safe to ship.

## How Does It Work?

```mermaid
%% title: Train, tune and evaluate: the full loop
flowchart TD
    A[("Data")]:::store --> B["Split the data"]:::service
    B -- "Locked away" --> T["Test set"]:::fail
    B --> TR["Training set"]:::service
    TR --> F["Fit: predict, measure loss,<br/>adjust parameters"]:::ai
    F --> V{"Validation or cross-validation<br/>score good?"}
    V -- "No: change hyperparameters" --> F
    V -- "Yes" --> FM["Final model"]:::ai
    FM --> E(["Evaluate once on the test set"]):::ok
    T --> E
```

1. **Split the data.** Keep a **test set** locked away. Often a **validation set** is also kept for tuning choices.
2. **Pick a model and a loss function.** A **loss function** is a score for how wrong the predictions are. Lower is better. For predicting prices it might be the average squared error; for categories it might be log loss.
3. **Fit the model.** The training algorithm makes predictions, computes the loss, and nudges the parameters to reduce it. Many models do this repeatedly with a technique such as [gradient descent](/topics/deep-learning/gradient-descent); simpler ones (like linear regression) can be solved directly.
4. **Tune hyperparameters.** **Hyperparameters** are settings you choose before training, such as how deep a tree may grow. Parameters are learned; hyperparameters are chosen. Compare options using the validation set or cross-validation, never the test set.
5. **Evaluate once at the end.** Score the final model on the untouched test set using suitable [metrics](/topics/machine-learning/evaluation-metrics).

### Cross-validation

When data is limited, **k-fold cross-validation** splits the training data into k parts (folds). The model trains on k-1 folds and is scored on the remaining one, rotating until every fold has been the exam. Averaging the k scores gives a steadier estimate than a single split.

| Dataset | Used for | Model sees it during training? |
|---|---|---|
| Training set | Learning parameters | Yes |
| Validation set | Choosing hyperparameters | No (only for tuning) |
| Test set | Final honest score | Never |

## Real-World Examples

- A bank trains a loan-default model on past loans and evaluates it on loans from a later period to mimic the real future.
- A photo app trains an image classifier, then checks accuracy on photos from users it never trained on.

## Practical Applications

Every supervised ML project follows this loop: churn prediction, demand forecasting, spam filtering, medical triage. Evaluation results also guide decisions such as collecting more data or choosing a simpler model.

## Code Examples

```python
from sklearn.datasets import load_diabetes
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_squared_error

X, y = load_diabetes(return_X_y=True)

# 1. Hold out a test set
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# 2. Pick hyperparameter alpha with cross-validation on training data only
best_alpha, best_score = None, float("-inf")
for alpha in [0.01, 0.1, 1.0, 10.0]:
    scores = cross_val_score(Ridge(alpha=alpha), X_train, y_train,
                             cv=5, scoring="neg_mean_squared_error")
    if scores.mean() > best_score:
        best_alpha, best_score = alpha, scores.mean()

# 3. Train final model and evaluate once on the test set
model = Ridge(alpha=best_alpha).fit(X_train, y_train)
test_mse = mean_squared_error(y_test, model.predict(X_test))
print("best alpha:", best_alpha, "test MSE:", round(test_mse, 1))
```

Step by step: `train_test_split` locks away 20% of rows. The loop tries four values of `alpha` (a regularization hyperparameter) using 5-fold cross-validation; scikit-learn reports errors as negative numbers so that "bigger is better", hence we maximize. Finally `fit` trains on all training data and `predict` is scored on the test set exactly once.

## Related Terminology

- **Epoch:** one full pass through the training data (used by iterative models).
- **Loss function:** the error score being minimized during training.
- **Generalization:** performance on new, unseen data.
- **Data leakage:** information from the test set accidentally influencing training.

## Common Mistakes and Limitations

- **Tuning on the test set.** Repeatedly checking the test score and adjusting turns it into a second training set. Its score becomes optimistic.
- **Leakage.** Scaling or imputing using the whole dataset before splitting leaks test information. Use a scikit-learn `Pipeline` to avoid this.
- **Wrong split for time data.** For forecasting, split by time, not randomly.
- **One number only.** A single accuracy figure can hide poor performance on important groups.

## Related Topics

- [Training Data and Testing Data](/topics/machine-learning/training-and-testing-data)
- [Overfitting and Underfitting](/topics/machine-learning/overfitting-and-underfitting)
- [Model Evaluation Metrics](/topics/machine-learning/evaluation-metrics)
- [Supervised Learning](/topics/machine-learning/supervised-learning)

## Summary

Training fits a model's parameters by reducing a loss on the training data. Evaluation honestly estimates real-world quality using data the model never saw. Use a validation set or cross-validation for tuning, touch the test set once, and guard against leakage.

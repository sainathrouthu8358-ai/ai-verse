---
description: Understand how an agent learns by trial and error from rewards and penalties, and try a tiny Q-learning example in Python.
difficulty: intermediate
keywords: reinforcement learning, agent, environment, reward, policy, Q-learning, exploration, RLHF
related: machine-learning/types-of-machine-learning, machine-learning/supervised-learning, machine-learning/unsupervised-learning, machine-learning/model-training-and-evaluation
---

## Introduction

Think of training a dog. You do not show it a labeled dataset of "sit" photos. You let it try things, give a treat when it does something right, and withhold the treat otherwise. Over time it learns which actions earn treats. **Reinforcement learning (RL)** works the same way for software.

## Simple Definition

> **Reinforcement learning** is a way for an **agent** to learn what actions to take in an **environment** by trial and error, guided by **rewards** and **penalties**, so as to maximize total reward over time.

## Why Is It Important?

Some problems are not about predicting a single answer but about choosing a *sequence of actions*, where early choices affect later outcomes. RL is behind game-playing systems that beat human champions at Go, parts of robot control, and the fine-tuning step known as reinforcement learning from human feedback (RLHF) used to make chatbots more helpful.

## How Does It Work?

```mermaid
%% title: The reinforcement learning loop
flowchart LR
    A["Agent<br/>(with its policy)"]:::ai -- "Action" --> E["Environment"]:::external
    E -- "Reward" --> A
    E -- "New state" --> A
    A -. "Updates its strategy<br/>after each step" .-> A
```

Key pieces:

| Term | Meaning | Game example |
|---|---|---|
| **Agent** | The learner | The player program |
| **Environment** | The world it acts in | The game |
| **State** | The current situation | Board position |
| **Action** | A choice it can make | Move left |
| **Reward** | Feedback score | +1 for a point, -1 for losing |
| **Policy** | The agent's strategy: which action in which state | "Move toward the coin" |

The agent must balance **exploration** (trying new actions to learn) and **exploitation** (using what already works). It also must handle **delayed rewards**: a chess move may only prove good many turns later.

A classic algorithm is **Q-learning**, which keeps a table of "Q-values": the expected total future reward for taking each action in each state. After every step it updates the value using the reward received and the best value available next.

## Real-World Examples

- **Games:** systems that learned Go, chess and video games through self-play.
- **Robotics:** learning to walk or grasp objects, often first in simulation.
- **Recommendations and ads:** adapting choices based on user responses.
- **Chatbots:** RLHF uses human preference ratings as the reward signal.
- **Resource control:** tuning energy use in data centers.

## Practical Applications

RL needs an environment where the agent can safely try things many times, usually a simulator. It is rarely the first choice for a typical website feature. If you can instead gather labeled examples, supervised learning is simpler and cheaper. RL is worth considering when decisions chain together and outcomes are measurable.

## Code Examples

A tiny Q-learning agent learns to walk right along a 5-cell corridor to reach a goal. Only NumPy is needed.

```python
import numpy as np

n_states, actions = 5, [0, 1]          # action 0 = left, 1 = right; goal is state 4
Q = np.zeros((n_states, 2))            # Q-table: value of each action in each state
alpha, gamma, epsilon = 0.5, 0.9, 0.2  # learning rate, future discount, exploration rate
rng = np.random.default_rng(0)

for episode in range(300):
    state = 0
    while state != 4:
        # Explore sometimes, otherwise take the best known action
        if rng.random() < epsilon:
            action = rng.choice(actions)
        else:
            action = int(np.argmax(Q[state]))

        next_state = min(state + 1, 4) if action == 1 else max(state - 1, 0)
        reward = 1.0 if next_state == 4 else 0.0

        # Q-learning update
        Q[state, action] += alpha * (reward + gamma * Q[next_state].max() - Q[state, action])
        state = next_state

print("Best action per state (1 = right):", np.argmax(Q, axis=1)[:4])
```

Step by step: the agent starts at cell 0. With probability `epsilon` it explores randomly, otherwise it picks the action with the highest Q-value. It earns a reward only at the goal, yet the update rule gradually spreads that value backward to earlier cells. After training, the best action in cells 0 to 3 is "right".

## Related Terminology

- **Episode** — one run from start to finish.
- **Discount factor (gamma)** — how much future rewards count compared to immediate ones.
- **Policy** — the mapping from states to actions.
- **Reward shaping** — designing the reward signal.
- **RLHF** — reinforcement learning from human feedback.

## Common Mistakes and Limitations

- **Badly designed rewards.** Agents exploit loopholes, maximizing the score without achieving what you intended.
- **Sample hungry.** RL often needs enormous numbers of trials.
- **Unsafe exploration.** Random trial and error is dangerous in the real world, so simulators are used.
- **Instability.** Results can vary widely between training runs.

## Related Topics

[Types of Machine Learning](/topics/machine-learning/types-of-machine-learning), [Supervised Learning](/topics/machine-learning/supervised-learning), [Unsupervised Learning](/topics/machine-learning/unsupervised-learning), [Model Training and Evaluation](/topics/machine-learning/model-training-and-evaluation).

## Summary

- An agent learns by acting, receiving rewards and improving its policy.
- It must balance exploration and exploitation.
- Best for sequential decision problems, usually with a simulator.
- Reward design is critical and easy to get wrong.
- For ordinary prediction tasks, supervised learning is usually simpler.

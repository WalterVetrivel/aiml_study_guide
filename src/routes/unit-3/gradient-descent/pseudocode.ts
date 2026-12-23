/** Stochastic gradient descent, simplified from the unit notes */
export const sgd = `
function SGD(training data, learning rate, epochs)
  set the weights to random values
  repeat for each epoch
    shuffle the training data
    for each training example do
      find the gradient of the cost for this example
      weights = weights - learning rate * gradient
    if the cost almost stops changing then break
  return the weights
`;

/** Batch gradient descent for the hours and marks data */
export const python = `import numpy as np

x = np.array([1, 2, 3, 4, 5])        # hours studied
y = np.array([42, 50, 50, 68, 70])   # marks

w0, w1, alpha, n = 0.0, 0.0, 0.05, len(x)
for i in range(2000):
    error = (w0 + w1 * x) - y
    w0 -= alpha * error.sum() / n
    w1 -= alpha * (error * x).sum() / n

print(round(w0, 2), round(w1, 2))`;

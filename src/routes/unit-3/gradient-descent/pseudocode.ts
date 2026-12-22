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

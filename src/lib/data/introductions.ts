/**
 * The top of each topic page: a short introduction, and what the reader can do
 * after the page. The keys are the topic ids in nav.ts. Every topic needs an
 * introduction and three to five outcomes, and `npm run check:content` looks for
 * them. An outcome starts with a verb and promises only what the page teaches.
 */
export interface Introduction {
	intro: string;
	outcomes: string[];
}

export const introductions: Record<string, Introduction | undefined> = {
	// Unit 1
	t01: {
		intro:
			'Artificial intelligence (AI) builds machines that do tasks that need human intelligence. This page covers the four approaches to AI, its history, its types and where it is used.',
		outcomes: [
			'Define AI and explain its four approaches.',
			'Describe the Turing test and the abilities that a machine needs to pass it.',
			'Outline the main events in the history of AI.',
			'Classify AI by capability and by functionality.',
			'Give examples of AI applications.'
		]
	},
	t02: {
		intro:
			'An agent perceives its environment through sensors and acts on it through actuators. This page shows what makes an agent rational, how to describe its task, and the types of agent programs.',
		outcomes: [
			'Define an agent, a percept sequence and an agent function.',
			'List the four things that rationality depends on.',
			'Write a PEAS description for a task.',
			'Classify a task environment by its properties.',
			'Compare the types of agent programs.'
		]
	},
	t03: {
		intro:
			'A problem-solving agent finds a sequence of actions that leads to a goal. This page shows how to describe a problem so that a search algorithm can solve it.',
		outcomes: [
			'List the four steps of a problem-solving agent.',
			'Define a problem by its five components.',
			'Write the formulation of toy problems such as the 8-puzzle and the water jug problem.',
			'Explain the search tree and the frontier.',
			'Name the four measures of a search algorithm.'
		]
	},
	t04: {
		intro:
			'Uninformed search knows only what the problem definition gives. This page covers six strategies and shows how the order of expanding nodes makes them different.',
		outcomes: [
			'Define uninformed search.',
			'Trace BFS and DFS on a tree and on a graph.',
			'Find the cheapest path with uniform-cost search.',
			'Explain depth-limited, iterative deepening and bidirectional search.',
			'Compare the strategies by completeness, optimality, time and memory.'
		]
	},
	t05: {
		intro:
			'Informed search uses a heuristic, an estimate of the cost to the goal, to decide where to look next. This page covers greedy best-first search and A*.',
		outcomes: [
			'Define informed search and a heuristic function.',
			'Explain how greedy best-first search works and where it fails.',
			'Trace A* on a graph.',
			'State when A* finds the cheapest path.',
			'Calculate the two heuristics of the 8-puzzle.'
		]
	},
	t06: {
		intro:
			'In a game, another player works against you. This page shows how minimax finds the best move, and how alpha-beta pruning finds the same move with less work.',
		outcomes: [
			'Define a game by its six elements.',
			'Find the best move in a game tree with minimax.',
			'Explain alpha and beta.',
			'Mark the branches that alpha-beta pruning skips.',
			'Explain why the order of the moves matters.'
		]
	},
	t07: {
		intro:
			'A constraint satisfaction problem (CSP) asks for values that satisfy every constraint. This page shows how to write a problem as a CSP and how to remove values that cannot work.',
		outcomes: [
			'Define a CSP by its variables, domains and constraints.',
			'Write map colouring, timetables and Sudoku as CSPs.',
			'Solve a cryptarithmetic puzzle.',
			'Identify the types of constraints.',
			'Apply arc consistency with the AC-3 algorithm.'
		]
	},
	t08: {
		intro:
			'Backtracking search solves a CSP by giving a value to one variable at a time and going back when no value fits. This page shows how to make it faster, and how local search repairs a complete assignment.',
		outcomes: [
			'Trace backtracking search on the 4-queens problem.',
			'Choose the next variable and value with the MRV, degree and LCV heuristics.',
			'Apply forward checking to a map colouring problem.',
			'Compare forward checking, constraint propagation and back-jumping.',
			'Solve a CSP by local search with the min-conflicts heuristic.'
		]
	},

	// Unit 2
	t09: {
		intro:
			'An agent needs a way to store what it knows and to reason with it. This page covers the ways to represent knowledge and the main types of reasoning.',
		outcomes: [
			'Explain a knowledge base and inference.',
			'Name the components of knowledge representation and reasoning.',
			'Compare the four techniques of knowledge representation.',
			'Tell the types of reasoning apart.',
			'Follow a small knowledge base as it finds new facts.'
		]
	},
	t10: {
		intro:
			'Propositional logic works with statements that are either true or false. This page covers its connectives, truth tables, equivalences and inference rules.',
		outcomes: [
			'Identify a proposition.',
			'Use the five logical connectives.',
			'Build a truth table to find a tautology, a contradiction or a contingency.',
			'Prove that two statements are equivalent.',
			'Apply inference rules such as modus ponens.'
		]
	},
	t11: {
		intro:
			'First-order logic adds objects, relations and quantifiers to propositional logic, so it can say more about the world. This page shows how to write it and how to reason with it.',
		outcomes: [
			'Name the components of first-order logic.',
			'Use the quantifiers "for all" and "there exists".',
			'Translate English sentences into first-order logic.',
			'Prove a statement with forward chaining and with resolution.',
			'Compare propositional logic with first-order logic.'
		]
	},
	t12: {
		intro:
			'An agent often has to act without knowing everything. This page shows how probability describes uncertainty, and how Bayes’ rule changes a belief when new evidence arrives.',
		outcomes: [
			'Explain the sources of uncertainty.',
			'Calculate a conditional probability.',
			'Check if two events are independent.',
			'Derive Bayes’ rule and name its parts.',
			'Solve problems with Bayes’ rule.'
		]
	},
	t13: {
		intro:
			'A Bayesian network is a graph that shows how random variables affect each other. This page covers its parts, how to calculate with it, and why it is compact.',
		outcomes: [
			'Name the parts of a Bayesian network.',
			'Read a conditional probability table.',
			'Calculate a joint probability from the network.',
			'Count the numbers that a network needs.',
			'Explain conditional independence and the Markov blanket.'
		]
	},
	t14: {
		intro:
			'Exact inference finds the exact probability of a variable when we know the evidence. This page covers variable elimination, the junction tree algorithm and belief propagation.',
		outcomes: [
			'Identify the query, evidence and hidden variables.',
			'Solve a query with variable elimination.',
			'List the steps of the junction tree algorithm.',
			'Explain message passing in belief propagation.',
			'Explain why exact inference is hard in large networks.'
		]
	},
	t15: {
		intro:
			'Approximate inference estimates a probability when an exact answer takes too long. This page covers methods that use random samples, and two methods that do not.',
		outcomes: [
			'Explain why approximate inference is needed.',
			'Estimate a probability with direct sampling and rejection sampling.',
			'Calculate the weight of a sample in likelihood weighting.',
			'Describe the steps of Gibbs sampling.',
			'Explain variational inference and loopy belief propagation.'
		]
	},

	// Unit 3
	t16: {
		intro:
			'Machine learning lets a computer learn from data without a rule for every case. This page covers its definition, its parts, its life cycle and its place in AI.',
		outcomes: [
			'Define machine learning and give Mitchell’s definition.',
			'Compare traditional programming with machine learning.',
			'List the stages of the machine learning life cycle.',
			'Describe common issues in machine learning.',
			'Tell AI, machine learning and deep learning apart.'
		]
	},
	t17: {
		intro:
			'Machine learning has four main types: supervised, unsupervised, semi-supervised and reinforcement learning. This page shows how each one learns and when to use it.',
		outcomes: [
			'Define the four types of machine learning.',
			'List the steps to train a supervised model.',
			'Give an example of each type.',
			'Compare the types by the data that they use.',
			'Choose the right type for a problem.'
		]
	},
	t18: {
		intro:
			'Regression predicts a number and classification predicts a category. This page covers the types of each task, common algorithms and the metrics that measure them.',
		outcomes: [
			'Tell regression and classification apart.',
			'Name the types of regression and classification.',
			'Calculate MAE, MSE and RMSE.',
			'Calculate accuracy, precision, recall and F1-score from a confusion matrix.',
			'Explain when accuracy misleads.'
		]
	},
	t19: {
		intro:
			'Unsupervised learning finds patterns in data without labels. This page covers clustering, dimensionality reduction, association rules and anomaly detection.',
		outcomes: [
			'Name the four types of unsupervised learning.',
			'Explain what clustering and PCA do.',
			'Calculate support, confidence and lift.',
			'Describe the Apriori and Eclat algorithms.',
			'Compare unsupervised learning with supervised learning.'
		]
	},
	t20: {
		intro:
			'In reinforcement learning, an agent learns by trying actions and getting rewards. This page covers its parts and two algorithms, Q-learning and SARSA.',
		outcomes: [
			'Name the components of reinforcement learning.',
			'Explain exploration and exploitation.',
			'Update a Q-value with Q-learning and with SARSA.',
			'Compare Q-learning with SARSA.',
			'Give applications and challenges of reinforcement learning.'
		]
	},
	t21: {
		intro:
			'Raw data has gaps, errors and different scales. This page shows how to clean and transform data, and how to create and select useful features.',
		outcomes: [
			'List the steps of data preprocessing.',
			'Fill missing values and find outliers with the IQR.',
			'Normalise and standardise a column of numbers.',
			'Encode categorical data.',
			'Compare the methods of feature selection.'
		]
	},
	t22: {
		intro:
			'Probability and statistics help a model to describe data and to handle uncertainty. This page covers the basic measures, common distributions, maximum likelihood, and bias and variance.',
		outcomes: [
			'Calculate the mean, variance and standard deviation.',
			'Explain covariance and correlation.',
			'Use the Gaussian distribution to describe data.',
			'Find a maximum likelihood estimate.',
			'Explain the bias-variance trade-off.'
		]
	},
	t23: {
		intro:
			'Gradient descent trains a model by taking small steps that reduce its error. This page covers the cost function, the learning rate and the three types of gradient descent.',
		outcomes: [
			'Explain what a cost function measures.',
			'Calculate a few steps of gradient descent.',
			'Describe the effect of the learning rate.',
			'Compare batch, stochastic and mini-batch gradient descent.',
			'Describe the challenges, such as local minima and vanishing gradients.'
		]
	},

	// Unit 4
	t24: {
		intro:
			'Linear regression fits a line, or a plane, to data and uses it to predict a number. This page shows how least squares and the normal equation find the best weights.',
		outcomes: [
			'Write the model for one variable and for many variables.',
			'State the assumptions of linear regression.',
			'Fit a line with least squares.',
			'Find the weights with the normal equation.',
			'Choose between the normal equation and gradient descent.'
		]
	},
	t25: {
		intro:
			'Regularisation adds a penalty for large weights, so that a model does not overfit. This page compares its two main forms, ridge and lasso.',
		outcomes: [
			'Explain why regularisation reduces overfitting.',
			'Write the cost functions of ridge and lasso.',
			'Explain why lasso can make a weight exactly 0.',
			'Describe the effect of a larger λ on bias and variance.'
		]
	},
	t26: {
		intro:
			'Bayesian linear regression gives a distribution for the weights, not one fixed value. This page shows how it joins a prior belief with data, and how sure its predictions are.',
		outcomes: [
			'Explain the prior, the likelihood and the posterior.',
			'List the steps of Bayesian linear regression.',
			'Calculate the posterior for one weight.',
			'Explain what the predictive distribution shows.',
			'Relate the method to ridge regression.'
		]
	},
	t27: {
		intro:
			'A linear classifier separates classes with a straight boundary. This page covers discriminant functions, and logistic regression, which also gives a probability.',
		outcomes: [
			'Classify a point with a discriminant function.',
			'Explain the sigmoid function and the decision rule.',
			'Calculate a probability with logistic regression.',
			'Explain the binary cross-entropy loss.',
			'Extend the model to many classes with One-vs-Rest and softmax.'
		]
	},
	t28: {
		intro:
			'Naive Bayes classifies an example with Bayes’ theorem and one simple assumption: the features are independent within each class. This page shows how it works, step by step.',
		outcomes: [
			'Compare generative and discriminative models.',
			'State the naive independence assumption.',
			'Classify an example by hand with naive Bayes.',
			'Fix a zero probability with Laplace smoothing.',
			'Choose between Gaussian, multinomial and Bernoulli naive Bayes.'
		]
	},
	t29: {
		intro:
			'A support vector machine (SVM) separates two classes with the widest possible margin. This page covers hard and soft margins, and the kernel trick for curved boundaries.',
		outcomes: [
			'Define the hyperplane, the margin and the support vectors.',
			'Find the maximum margin for two points.',
			'Compare hard margin and soft margin SVMs.',
			'Describe the effect of C.',
			'Explain the kernel trick and name common kernels.'
		]
	},
	t30: {
		intro:
			'A decision tree makes a prediction by asking one question at a time. This page shows how to choose each question with entropy, information gain or the Gini index.',
		outcomes: [
			'Name the parts of a decision tree.',
			'Calculate entropy, information gain and the Gini index.',
			'Choose the root node and build a complete tree.',
			'Write the rules of a tree.',
			'Explain how pruning reduces overfitting.'
		]
	},
	t31: {
		intro:
			'A random forest joins many decision trees and lets them vote. This page shows how its two sources of randomness make the forest more accurate than one tree.',
		outcomes: [
			'Explain bootstrap samples and feature randomness.',
			'List the steps of the random forest algorithm.',
			'Combine the votes of many trees.',
			'Explain the out-of-bag error and feature importance.',
			'Compare a decision tree with a random forest.'
		]
	},
	t32: {
		intro:
			'A model that learns the noise in its training data does badly on new data. This page shows how to find and reduce overfitting, and how cross-validation tests a model fairly.',
		outcomes: [
			'Tell underfitting, a good fit and overfitting apart.',
			'List the techniques that reduce overfitting.',
			'Calculate the score of K-fold cross-validation.',
			'Compare hold-out, K-fold, stratified K-fold and LOOCV.',
			'Choose a model with cross-validation.'
		]
	},
	t33: {
		intro:
			'A metric shows how good a model is, and the right one depends on the cost of each mistake. This page covers the metrics for classification and for regression.',
		outcomes: [
			'Read a confusion matrix.',
			'Calculate accuracy, precision, recall and F1-score.',
			'Choose between precision and recall.',
			'Explain the ROC curve and AUC.',
			'Name the metrics for regression.'
		]
	},
	t34: {
		intro:
			'Hyperparameters are the settings that we choose before training. This page shows how to compare settings fairly, and the main methods to search for good ones.',
		outcomes: [
			'Tell parameters and hyperparameters apart.',
			'Explain why a validation set is needed.',
			'List the steps of tuning.',
			'Count the combinations in a grid search.',
			'Compare grid search, random search and Bayesian optimisation.'
		]
	},
	t35: {
		intro:
			'Interpretability is how well a person can understand and trust a model. This page covers models that explain themselves, and methods that explain a model after training.',
		outcomes: [
			'Explain why interpretability matters.',
			'Tell interpretable models and black-box models apart.',
			'Explain a prediction with coefficients or a decision path.',
			'Describe feature importance, PDP, SHAP and LIME.',
			'Tell global and local explanations apart.'
		]
	},

	// Unit 5
	t36: {
		intro:
			'Ensemble learning combines several models into one stronger model. This page covers voting, bagging and stacking, and shows why a group can do better than one learner.',
		outcomes: [
			'Explain how to make the learners different.',
			'Combine the outputs of learners with voting.',
			'Explain why averaging reduces the variance.',
			'Describe bagging with bootstrap samples.',
			'Compare bagging, boosting and stacking.'
		]
	},
	t37: {
		intro:
			'Boosting trains weak learners one after another, and each one works on the mistakes of the previous ones. This page shows AdaBoost step by step.',
		outcomes: [
			'Define weak and strong learners.',
			'List the steps of AdaBoost.',
			'Update the weights of the examples after a round.',
			'Calculate the error and the vote of a learner.',
			'Compare bagging with boosting.'
		]
	},
	t38: {
		intro:
			'K-means divides data without labels into K groups, each around its own centre. This page shows the algorithm by hand, and how to choose K.',
		outcomes: [
			'List the steps of K-means.',
			'Cluster a small set of points by hand.',
			'Calculate the reconstruction error.',
			'Choose K with the elbow method and the silhouette score.',
			'Explain why the starting centroids matter.'
		]
	},
	t39: {
		intro:
			'K-nearest neighbours (KNN) classifies a new point by looking at the stored points that are closest to it. This page covers distances, feature scaling and the choice of K.',
		outcomes: [
			'Explain instance-based and lazy learning.',
			'Calculate Euclidean, Manhattan and Hamming distances.',
			'Classify a point with KNN.',
			'Explain why features must be scaled.',
			'Describe the effect of K and choose a good value.'
		]
	},
	t40: {
		intro:
			'A Gaussian mixture model (GMM) describes data as a mix of several Gaussians, so a point can belong partly to more than one cluster. This page shows how EM learns the model.',
		outcomes: [
			'Tell hard and soft clustering apart.',
			'Describe the parts of a GMM.',
			'Calculate the responsibilities in the E-step.',
			'Update the parameters in the M-step.',
			'Compare K-means with a GMM.'
		]
	}
};

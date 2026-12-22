/** Ridge and lasso with the costs of the page: sum of squared errors + λ × penalty */
import { lasso, ridge, type Mat, type Vec } from '#lib/engines/ml';

export const ridgeFit = (X: Mat, y: Vec, lambda: number) => ridge(X, y, lambda);

/** The shared lasso divides the squared error by 2n, so λ is divided by 2n too */
export const lassoFit = (X: Mat, y: Vec, lambda: number) => lasso(X, y, lambda / (2 * X.length));

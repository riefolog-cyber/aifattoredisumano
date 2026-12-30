import { Route, Switch } from "wouter";
import LearningSite from "./pages/learning-site";
import { NotFound } from "./pages/not-found";
import { ErrorBoundary } from "./components/error-boundary";

function App() {
  return (
    <ErrorBoundary>
      <Switch>
        <Route path="/" component={LearningSite} />
        <Route component={NotFound} />
      </Switch>
    </ErrorBoundary>
  );
}

export default App;

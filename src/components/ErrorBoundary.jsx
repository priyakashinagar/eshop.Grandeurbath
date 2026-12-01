import { Component } from 'react'
import { Button } from 'antd'

// Shows a friendly message instead of a blank page if a page crashes; other pages keep working
export default class ErrorBoundary extends Component {
  state = { error: null, resetKey: this.props.resetKey }

  static getDerivedStateFromError(error) {
    return { error }
  }

  // Moving to another page clears the error
  static getDerivedStateFromProps(props, state) {
    return props.resetKey !== state.resetKey ? { error: null, resetKey: props.resetKey } : null
  }

  componentDidCatch(error, info) {
    console.error('Page error:', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <section className="container-x py-16 text-center">
        <h1 className="text-2xl font-bold text-heading">Something went wrong on this page</h1>
        <p className="mt-2">Please reload the page. If it keeps happening, contact us and we will fix it.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button type="primary" size="large" onClick={() => window.location.reload()}>Reload page</Button>
          <Button size="large" href="/">Go to home</Button>
        </div>
      </section>
    )
  }
}

import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || '发生了一点小意外',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="pixel-panel max-w-md w-full p-6 text-center space-y-4">
            <h2 className="font-pixel text-xl text-[#3B281E]">喵呜，页面开小差了</h2>
            <p className="text-sm text-[#786051] break-words">
              {this.state.message.length > 140
                ? `${this.state.message.slice(0, 140)}…`
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="pixel-btn bg-[#E06D53] text-white font-medium text-sm px-5 py-2.5 rounded-md whitespace-nowrap"
            >
              重新回到小屋
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

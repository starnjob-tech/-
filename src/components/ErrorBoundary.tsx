import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      message: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || '요청을 처리하는 중 오류가 발생했습니다.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF6F0] px-4 py-16 text-[#2C1A12]">
          <div className="max-w-md w-full bg-[#FFFFFF] border border-[#2C1A12]/15 rounded-sm p-8 text-center shadow-lg">
            <AlertTriangle className="h-8 w-8 text-[#87662A] mx-auto" />
            <h2 className="mt-4 font-[family-name:var(--font-display)] text-xl font-semibold text-[#2C1A12]">
              화면을 불러오는 중 문제가 발생했습니다
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#5C4438]">
              일시적인 통신 오류이거나 접근 권한이 제한된 요청입니다. 잠시 후 다시 시도해 주세요.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex min-h-[42px] items-center gap-2 bg-[#2C1A12] px-5 py-2 text-xs font-medium text-[#FAF6F0] rounded-sm hover:bg-[#3E261B] transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>다시 시도</span>
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex min-h-[42px] items-center border border-[#2C1A12]/25 px-4 py-2 text-xs font-medium text-[#2C1A12] rounded-sm hover:bg-[#FAF6F0] transition-colors cursor-pointer"
              >
                페이지 새로고침
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

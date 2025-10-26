# Contributing to SheetSmith

Thank you for your interest in contributing to SheetSmith! This document provides guidelines and instructions for contributing to the project.

## Development Setup

### Prerequisites
- Node.js 18 or higher
- Xcode 14+ (for iOS development)
- CocoaPods (for iOS dependencies)
- Android Studio (for Android development)

### Getting Started

1. Clone the repository:
```bash
git clone https://github.com/yourusername/SheetSmith-Offline-Spreadsheet-Editor.git
cd SheetSmith-Offline-Spreadsheet-Editor
```

2. Install dependencies:
```bash
npm install
```

3. Install iOS dependencies:
```bash
cd ios && pod install && cd ..
```

4. Run the app:
```bash
# iOS
npm run ios

# Android
npm run android
```

## Code Style

We use ESLint and Prettier to maintain consistent code style. Before committing:

```bash
# Lint your code
npm run lint

# Format with Prettier
npm run format

# Type check
npm run typecheck
```

## Testing

Write tests for new features and bug fixes:

```bash
# Run tests
npm test

# Run tests in watch mode
npm test -- --watch
```

## Pull Request Process

1. **Fork the repository** and create your branch from `main`
2. **Make your changes** following the code style guidelines
3. **Add tests** for new functionality
4. **Update documentation** if needed
5. **Run all tests** and ensure they pass
6. **Submit a pull request** with a clear description of your changes

### Pull Request Guidelines

- Keep changes focused and atomic
- Write clear, descriptive commit messages
- Reference related issues in your PR description
- Ensure all CI checks pass
- Request review from maintainers

## Commit Message Format

Follow conventional commits format:

```
type(scope): subject

body

footer
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

Example:
```
feat(formula): add VLOOKUP function support

Implement VLOOKUP function with support for exact and approximate matches.
Includes tests and documentation updates.

Closes #123
```

## Architecture Guidelines

### State Management
- Use Zustand for global state
- Keep stores focused and domain-specific
- Use Immer middleware for immutable updates

### Components
- Create reusable components in `src/components/base`
- Use TypeScript interfaces for props
- Implement proper accessibility labels
- Follow the design system tokens

### Performance
- Use React.memo for expensive components
- Implement virtualization for large lists
- Use Reanimated worklets for animations
- Profile performance changes

### Testing
- Write unit tests for utilities and engines
- Write component tests for UI components
- Test edge cases and error conditions
- Aim for >80% code coverage

## Feature Requests

Have an idea for a new feature? Please:

1. Check if it already exists in Issues
2. Create a new issue with the `feature` label
3. Describe the feature and use cases
4. Wait for discussion and approval before implementing

## Bug Reports

Found a bug? Please:

1. Check if it's already reported in Issues
2. Create a new issue with the `bug` label
3. Include:
   - Steps to reproduce
   - Expected behavior
   - Actual behavior
   - Screenshots if applicable
   - Device and OS version

## Questions?

- Open a GitHub issue with the `question` label
- Join our community discussions
- Check the documentation first

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

Thank you for contributing to SheetSmith!

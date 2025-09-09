# Developer Signature Component

A reusable signature component for north-tower portfolio projects.

## Usage

```tsx
import DeveloperSignature from '@/components/DeveloperSignature';

// Minimal signature (default)
<DeveloperSignature />

// Badge style
<DeveloperSignature variant="badge" />

// Detailed signature with links
<DeveloperSignature 
  variant="detailed" 
  showGitHub={true}
  showPortfolio={true}
  portfolioUrl="https://your-portfolio.com"
/>
```

## Variants

### Minimal
- Small, subtle signature
- Perfect for headers, footers, or sidebars
- Shows: colored dot + "north-tower" + optional GitHub icon

### Badge
- Rounded badge style
- Good for prominent placement
- Shows: colored dot + "Developed by north-tower" + external link icon

### Detailed
- Full signature with links
- Perfect for portfolio footers
- Shows: colored dot + name + GitHub link + Portfolio link

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `'minimal' \| 'detailed' \| 'badge'` | `'minimal'` | Signature style |
| `showGitHub` | `boolean` | `true` | Show GitHub link |
| `showPortfolio` | `boolean` | `false` | Show portfolio link |
| `portfolioUrl` | `string` | `'https://github.com/north-tower'` | Portfolio URL |
| `className` | `string` | `''` | Additional CSS classes |

## Customization

The component uses a consistent color scheme:
- **Primary**: Blue to purple gradient (`from-blue-500 to-purple-500`)
- **Background**: Light blue to purple (`from-blue-50 to-purple-50`)
- **Text**: Blue tones (`text-blue-700`)

## Replication Across Projects

1. Copy the `DeveloperSignature.tsx` component
2. Update the GitHub username if needed
3. Import and use in your project
4. Customize colors by modifying the gradient classes

## Examples

### Header Signature
```tsx
<DeveloperSignature variant="minimal" className="hidden sm:flex" />
```

### Footer Signature
```tsx
<DeveloperSignature 
  variant="detailed" 
  showGitHub={true}
  showPortfolio={true}
  portfolioUrl="https://north-tower.dev"
/>
```

### Call-to-Action Badge
```tsx
<DeveloperSignature 
  variant="badge" 
  className="mx-auto"
/>
```

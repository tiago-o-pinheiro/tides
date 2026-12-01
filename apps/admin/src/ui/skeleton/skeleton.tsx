import './skeleton.css'

export type SkeletonShape =
  | 'stat-value'
  | 'plate-stat-value'
  | 'stat-sub'
  | 'line'
  | 'line-short'
  | 'line-long'

interface SkeletonProps {
  shape: SkeletonShape
}

export const Skeleton = ({ shape }: SkeletonProps) => (
  <span className={`skeleton skeleton--${shape}`} aria-hidden />
)

import { parseBasics } from './foundations.js'

export const mappings = parseBasics(String.raw`
@mappings
turns|Measuring an angle|right vectors|lens|[0]\;[1]=[2]|\angle~Angle~An angle measures a turn. A full turn is 360 degrees, written 360°.|(u,v)~Two directions~Start along u. A quarter turn toward a perpendicular direction is 90°.|45^\circ~Half a right angle~Here v turns halfway to perpendicular. Changing either arrow’s length leaves the angle alone.
tangents|Tangents|turns limits|lens|[0]\to[1],\quad [2]|Q~Nearby point~Join P to another point Q on the curve. The line through both points is a secant.|P~Meeting point~Slide Q toward P. The limiting direction of the secant gives the tangent at P.|\angle(u,v)=45^\circ~Tangent angle~Measure the angle between curves using their two tangent directions, u and v.
similarity|One scale, one turn|turns scale linear norm|lens|[0:Av]=[1][2:R(v)]|Av~Mapped arrow~Picture a small wheel of arrows. A map A carries each arrow v to a new arrow Av.|\lambda~Common scale~The positive number λ scales every arrow by the same factor. The wheel stays round.|R(v)~Rotation~R turns all arrows together. Each direction changes by the same amount, so the gaps stay fixed.
conformal|Conformal maps|tangents similarity|lens|[0]=[1]=[2]|\angle(u,v)~Original angle~A conformal map preserves every angle where curves meet. Start with these two directions, 45° apart.|\angle(u',v')~Mapped angle~Zoom in on the crossing. Both directions rotate together and stretch by the same factor.|45^\circ~Same opening~Drag P. The two little circles change relative size, yet the opening stays at 45°.
stretch-test|Unequal stretch|conformal|lens|[0]\mapsto[1],\quad [2]|(x,y)~Input point~Double every horizontal distance and keep the heights fixed. What happens to the diagonal?|(2x,y)~Stretch across~The diagonal now runs two steps across for every step up. The round test wheel becomes an ellipse.|\theta\ne45^\circ~Changed angle~The angle θ closes to 26.6°. Even though the grid keeps its right angles, this map fails the test.
square-map|Squaring a point|conformal complex|lens|[0]=[1]\mapsto[2]|z~Complex point~Use a complex number z to name a point. Its distance from zero is its magnitude.|x+iy~Coordinates~Read x across and y up. The imaginary unit i squares to −1.|z^2~Square~Multiplying z by itself gives (x² − y², 2xy). Straight grid lines can now bend into parabolas.
local-derivative|Why squaring works|square-map limits|lens|[0]=[1]+[2]|(z+h)^2-z^2~Change in output~Take a small step h from z. Its mapped step is the new square minus the old square.|2zh~Linear part~Multiplying h by 2z scales its length by twice the magnitude of z and adds the same turn to every h.|h^2~Remainder~Halve h and the error shrinks fourfold. For z ≠ 0 the local rule, called the derivative, multiplies by 2z.
critical-zero|What fails at zero?|local-derivative|lens|[0],\quad [1]\mapsto[2]|z=0~Zero scale~At zero the linear part vanishes. The whole mapped step comes from squaring h.|45^\circ~Incoming turn~Take two rays from zero, one horizontal and one diagonal. Their directions differ by 45°.|90^\circ~Doubled turn~Squaring doubles each ray’s direction angle here. They now meet at 90°, so zero is an exception.
sphere-lift|Plane to sphere|conformal norm|lens|[0:r^2]=[1:x^2+y^2],\quad [2:\lambda=\frac{2}{1+r^2}]|r~Distance from center~Start at distance r from the center of a flat map. Draw a line to the north pole of the unit sphere.|(x,y)~Planar point~The other intersection lifts (x, y) onto the sphere. This reverses stereographic projection.|\lambda~Local scale~Scale falls from 2 at the center to 1 at radius 1. Measure angles on the surface and they stay the same.
`)

// The guided route starts with a visual question. The DAG keeps its prerequisite order.
export const path = [
  'conformal',
  'turns',
  'tangents',
  'similarity',
  'stretch-test',
  'square-map',
  'local-derivative',
  'critical-zero',
  'sphere-lift',
]

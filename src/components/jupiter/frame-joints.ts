import { Group, Shape } from "three";
import { opening, plate, ring, transverse } from "./mechanical-shapes";
import { tube, type Finishes, type Point } from "./surfaces";

// These weldments belong to the frame and stay with it as the bolt-on parts lift off.
export function buildFrameJoints(frame: Group, f: Finishes) {
  const pivotWeb = new Shape();
  pivotWeb.moveTo(-.105, .118);
  pivotWeb.quadraticCurveTo(-.118, .119, -.112, .096);
  pivotWeb.lineTo(-.068, .028);
  pivotWeb.quadraticCurveTo(-.046, -.013, -.018, -.022);
  pivotWeb.lineTo(.037, -.025);
  pivotWeb.quadraticCurveTo(.048, -.025, .049, -.014);
  pivotWeb.lineTo(.035, .004);
  pivotWeb.quadraticCurveTo(-.026, .037, -.087, .111);
  pivotWeb.closePath();
  opening(pivotWeb, -.049, .031, .0085);
  opening(pivotWeb, .013, -.007, .005);

  const steeringWeb = new Shape();
  steeringWeb.moveTo(-.042, .107);
  steeringWeb.quadraticCurveTo(-.039, .116, -.029, .111);
  steeringWeb.lineTo(.019, .043);
  steeringWeb.quadraticCurveTo(.033, .018, .023, -.032);
  steeringWeb.lineTo(.007, -.092);
  steeringWeb.quadraticCurveTo(-.002, -.100, -.008, -.085);
  steeringWeb.lineTo(-.002, -.003);
  steeringWeb.quadraticCurveTo(-.004, .040, -.042, .107);
  steeringWeb.closePath();
  opening(steeringWeb, .006, .029, .007);

  for (const side of [-1, 1]) {
    plate(frame, f.darkAlloy, [-.225, .274, side * .136], transverse, pivotWeb, .004);
    plate(frame, f.darkAlloy, [.323, .701, side * .047], transverse, steeringWeb, .0035);
    const seam: Point[] = [
      [-.324, .381, side * .139], [-.296, .341, side * .139],
      [-.270, .305, side * .138], [-.242, .276, side * .137],
    ];
    tube(frame, f.darkAlloy, seam, .0025, 6);
  }
  const stemAxis: Point = [-.089, .363, 0];
  ring(frame, f.darkAlloy, [.255, .948, 0], stemAxis, .025, .036, .014);
  ring(frame, f.darkAlloy, [.34, .60, 0], stemAxis, .027, .039, .018);
}

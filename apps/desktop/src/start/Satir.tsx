import { Icon, type IconName } from "../ui/icons";

/** Ana sayfadaki listelerin tıklanabilir satırı. */
export function Satir(props: {
  simge: IconName;
  ad: string;
  yer: string;
  lab?: string;
  ac: () => void;
  silik?: boolean;
  /** Satırın yanındaki ek düğmeler. */
  ek?: React.ReactNode;
}) {
  return (
    <li
      data-silik={props.silik || undefined}
      data-ekli={!!props.ek || undefined}
    >
      <button type="button" data-lab={props.lab} onClick={props.ac}>
        <Icon name={props.simge} size={20} />
        <span>{props.ad}</span>
        <small>{props.yer}</small>
      </button>
      {props.ek}
    </li>
  );
}

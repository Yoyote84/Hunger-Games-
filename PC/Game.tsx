import styles from "./pc.module.css";
import HungerGamesApp from "@/components/HungerGamesApp";

export default function PCGame() {
  return (
    <div className={styles.scope}>
      <HungerGamesApp edition="pc" />
    </div>
  );
}

import styles from "./mobile.module.css";
import HungerGamesApp from "@/components/HungerGamesApp";

export default function MobileGame() {
  return (
    <div className={styles.scope}>
      <HungerGamesApp edition="mobile" />
    </div>
  );
}

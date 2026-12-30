import { ReactNode, useContext, useState } from "react";

// components
import { AdminView, AdminIconButton, Loading } from "@/components";

// context
import { GlobalStateContext } from "@context/GlobalContext";

/** setErrorMessage stores errors as `Error: "message"`; players only need the message. */
const toReadableError = (error: string) => error.replace(/^Error: "?|"$/g, "").replace(/\\"/g, '"');

export const PageContainer = ({
  children,
  hideHeader,
  isLoading,
  headerText,
}: {
  children: ReactNode;
  /** Leaves out the masthead and settings, so nothing competes with the typing. */
  hideHeader?: boolean;
  isLoading: boolean;
  headerText: string;
}) => {
  const { error, isAdmin } = useContext(GlobalStateContext);
  const [showSettings, setShowSettings] = useState(false);

  if (isLoading) return <Loading />;

  return (
    <main className="tg-page">
      {hideHeader ? (
        <h1 className="tg-sr-only">{headerText}</h1>
      ) : (
        <header className="tg-nameplate">
          <h1>{headerText}</h1>
          {isAdmin && <AdminIconButton setShowSettings={setShowSettings} showSettings={showSettings} />}
        </header>
      )}
      {error && (
        <p className="tg-error" role="alert">
          {toReadableError(error)}
        </p>
      )}
      {showSettings && !hideHeader ? <AdminView /> : children}
    </main>
  );
};

export default PageContainer;

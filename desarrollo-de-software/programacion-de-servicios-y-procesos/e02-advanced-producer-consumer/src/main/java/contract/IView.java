package contract;

import view.dto.GameSnapshot;
import view.dto.SettingsVM;
import view.theme.Themed;

public interface IView extends Themed {
    // ------------------------------------------------------------------
    // Wiring
    // ------------------------------------------------------------------
    void setPresenter(IPresenter presenter);

    // ------------------------------------------------------------------
    // Display
    // ------------------------------------------------------------------
    void showView();
    void render(GameSnapshot snapshot);
    void showSettings(SettingsVM settings);
    void showMessage(String text);
}

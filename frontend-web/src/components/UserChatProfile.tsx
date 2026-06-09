import { colorClassnamesAndCharacterCategorized } from "../constants/color-characters";
import type { UserDataInterface } from "../types/user-data.interface";

export default function UserChatProfile({
  userData,
  isOnline,
}: {
  userData?: UserDataInterface;
  isOnline: boolean;
}) {
  const contactSplittedName = userData?.name?.split("") || ["د", "م"];
  const colorClass =
    colorClassnamesAndCharacterCategorized.find((item) =>
      item.characters.includes(userData?.name[0]?.toLocaleLowerCase() || "")
    )?.className || colorClassnamesAndCharacterCategorized[0].className;

  return (
    <div
      className={`w-12 h-12 flex items-center justify-center rounded-full relative text-white shrink-0 ${colorClass}`}
    >
      {contactSplittedName[0]}
      {contactSplittedName[1]}
      {isOnline && (
        <span className="bg-green-400 w-4 h-4 absolute bottom-0 end-0 rounded-full border border-white"></span>
      )}
    </div>
  );
}

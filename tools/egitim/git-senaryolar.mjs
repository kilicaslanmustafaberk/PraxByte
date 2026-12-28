// 0.9.6: git-dogrula.mjs için sabit senaryolar ve tekrarlanabilir rastgele komut dizileri.
import { ADRES } from "../../apps/desktop/src/gitdepo/depo.ts";
import { int, pick, random } from "../../apps/desktop/src/lessons/types.ts";

const K=["git init","echo 'a' > a.txt","git add a.txt","git commit -m 'İlk'"];
export const SENARYOLAR = {
temel:["git status","git init","git status","echo 'Merhaba' > a.txt","git status","git add a.txt","git status","git commit -m 'İlk sayfa'","git status","git log","git log --oneline","echo 'iki' >> a.txt","git diff","git status","git commit -m x","git commit -am 'İki'","git log","git diff HEAD~1 HEAD","ls -a","cat a.txt","cat yok","git add yok.txt","git commit -m bos"],
dal:[...K,"git branch","git branch d","git switch d","echo b > b.txt","git add .","git commit -m B","git switch main","git merge d","git branch -d d","git branch","git switch -c e","echo c >> a.txt","git commit -am C","git switch main","echo z > z.txt","git add z.txt","git commit -m Z","git branch -d e","git merge e","git log","git log --oneline","git merge e","git switch yok","git switch main"],
cakisma:[...K,"git switch -c mavi","echo mavi > a.txt","git commit -am Mavi","git switch main","echo yeşil > a.txt","git commit -am Yeşil","git merge mavi","git status","cat a.txt","git commit -m x","git switch mavi","git merge mavi","echo turkuaz > a.txt","git add a.txt","git status","git commit -m 'Birleştir'","git log","git status"],
abort:[...K,"git switch -c m","echo m > a.txt","git commit -am M","git switch main","echo y > a.txt","git commit -am Y","git merge m","git merge --abort","git status","cat a.txt"],
geri:[...K,"echo b >> a.txt","git restore a.txt","cat a.txt","echo c >> a.txt","git add a.txt","git restore --staged a.txt","git status","git commit -am C","git revert HEAD","git revert --no-edit HEAD","git log","git reset --soft HEAD~1","git status","git reset","git reset --hard HEAD~1","git log --oneline","git commit --amend -m 'Yeni ad'","git log","git restore yok","git rm a.txt","git status","git commit -m sil"],
ignore:[...K,"echo gizli > .env","echo x > not.log","echo y > cikti/bir.txt","git status","echo '.env' > .gitignore","echo '*.log' >> .gitignore","echo 'cikti/' >> .gitignore","git status","git add .env","git add .","git status","git commit -m Yoksay","ls","ls -a","git rm --cached a.txt","git status"],
uzak:[...K,"git push","git push -u origin main","git remote -v",`git remote add origin ${ADRES}`,"git remote -v","git push","git push -u origin main","git status","git log --oneline","echo b >> a.txt","git commit -am B","git status","git push","git push",{arkadas:["d.txt","deniz\n","Deniz ekledi"]},"git fetch","git status","git log --oneline","git pull","git log --oneline","git branch -a",{arkadas:["e.txt","e\n","E"]},"echo k > k.txt","git add .","git commit -m K","git push","git push","git pull","git pull --no-rebase","git log","git push","git switch -c dal","git push","git push -u origin dal","git branch -a"],
kimlik:["git init","git config user.name","git config user.name 'Ada Yılmaz'","git config user.name","echo a > a","git add a","git commit -m 'Ortak iş' -m 'Co-authored-by: Deniz <deniz@ornek.com>'","git log","git checkout HEAD","git status","git switch main","git checkout -b x","git switch --detach HEAD","git branch","git add","git log -1"],
etiket:[...K,"git tag","git tag v0.1.0","git tag v0.1.0","echo b >> a.txt","git commit -am B","git tag -a v1.0.0 -m 'İlk sürüm'","git tag","git log --oneline","git show v1.0.0","git show v0.1.0","git show","git show HEAD~1","git tag -a v0.0.1 -m 'Eski' HEAD~1","git log","git tag -d v0.0.1","git tag -d v0.1.0","git tag -d yok","git diff v1.0.0 HEAD","git switch v1.0.0","git checkout v1.0.0","git switch main","git push origin v1.0.0",`git remote add origin ${ADRES}`,"git push -u origin main","git push origin v1.0.0","git push origin v1.0.0","git tag v1.0.1","git tag v1.0.2","git push --tags","git push origin --tags","git log --oneline"],
zula:[...K,"git stash","git stash pop","echo b >> a.txt","git stash","git status","cat a.txt","git stash list","git stash pop","git stash list","git stash push -m 'Yarım iş'","git stash list","echo c > c.txt","git add c.txt","echo d > d.txt","git stash","git status","git stash list","git stash pop","git status","git commit -m C","git stash apply","git status","git stash list","git restore a.txt","git stash drop","git stash drop","echo z >> a.txt","git stash","echo y >> a.txt","git stash pop","cat a.txt"],
zulaDal:[...K,"echo b > b.txt","git add .","git commit -m B","echo yarım >> a.txt","git stash","echo b2 >> b.txt","git commit -am B2","git stash pop","git status","git diff"],
rebase:[...K,"git switch -c oz","echo o > o.txt","git add .","git commit -m O1","echo o2 >> o.txt","git commit -am O2","git switch main","echo m > m.txt","git add .","git commit -m M","git switch oz","git rebase main","git log","git rebase main","git switch main","git merge oz","git log --oneline","git rebase yok","echo k >> a.txt","git switch -c z HEAD~1","git rebase main","git restore a.txt","git rebase main","git log --oneline"],
cekTabanla:[...K,`git remote add origin ${ADRES}`,"git push -u origin main",{arkadas:["d.txt","deniz\n","Deniz ekledi"]},"echo k > k.txt","git add .","git pull --rebase","git commit -m K","echo z >> a.txt","git pull --rebase","git commit -am Z","git push","git pull --rebase","git log --oneline","git push","git pull --rebase","echo s >> k.txt","git commit -am S","git pull --rebase",{arkadas:["e.txt","e\n","E"]},"git reset --hard HEAD~1","git pull --rebase","git status"],
sec:[...K,"git switch -c oz","echo b > b.txt","git add .","git commit -m 'Düzeltme'","echo c > c.txt","git add .","git commit -m 'Deneme'","git switch main","git cherry-pick oz~1","git log","ls","git status","echo x > x.txt","git add .","git cherry-pick oz","git commit -m X","git cherry-pick oz","git log --oneline","git cherry-pick yok",`git remote add origin ${ADRES}`,"git push -u origin main",{arkadas:["d.txt","deniz\n","Deniz ekledi"]},"git fetch","git switch oz","git cherry-pick origin/main","git log -1","git cherry-pick main~1"],
tasi:["echo a > a.txt","cp a.txt b.txt","mv a.txt c.txt","ls","cat b.txt","mv yok z","cp b.txt b.txt","mv c.txt b.txt","ls","git init","git add .","git commit -m İlk sayfa","git commit --message 'İlk'","mv b.txt d.txt","git status","git switch --create oz","git branch --delete oz","git switch main","git branch --delete oz"],
klon:[{arkadas:["a.txt","a\n","A"]},{arkadas:["b.txt","b\n","B"]},`git clone ${ADRES}`,"git status","cd proje","git status","git log --oneline","git branch -a","git remote -v",{arkadas:["a.txt","a\nz\n","Z"]},"git pull"],
};

/** Aynı tohum aynı diziyi verir. `uzak`: uzak depo ve arkadaşın commit'leri de katılır. */
export function dizi(tohum, uzak) {
	const r = random(tohum);
	const f = () => pick(r, ["a.txt", "b.txt", "c/d.txt"]);
	const br = () => pick(r, ["main", "x", "y"]);
	let k = 0;
	const adimlar = [
		()=>`echo s${int(r,1,5)} > ${f()}`,
		()=>`echo s${int(r,1,5)} >> ${f()}`,
		()=>`echo s${int(r,1,5)} >> a.txt`,
		()=>"git add .",
		()=>"git add .",
		()=>`git add ${f()}`,
		()=>`git commit -m m${k}`,
		()=>`git commit -am k${k}`,
		()=>`git commit -am k${k}`,
		()=>`git switch -c ${br()}`,
		()=>`git switch ${br()}`,
		()=>`git switch ${br()}`,
		()=>`git merge ${br()}`,
		()=>`git merge ${br()}`,
		()=>"git status",
		()=>"git log",
		()=>pick(r,["git diff","git diff --staged"]),
		()=>`git restore ${f()}`,
		()=>`git restore --staged ${f()}`,
		()=>pick(r,["git reset --hard","git reset --soft HEAD~1","git reset HEAD~1","git reset","git merge --abort"]),
		()=>"git revert --no-edit HEAD",
		()=>`git branch -d ${br()}`,
		()=>pick(r,[`git rm ${f()}`,`rm ${f()}`,`git commit --amend -m d${k}`]),
		()=>"git push -u origin main",
		()=>"git push",
		()=>"git pull --no-rebase",
		()=>"git pull",
		()=>"git fetch",
		()=>({arkadas:[f(),`z${k}\nq\n`,`D${k}`]}),
		()=>"git status",
	];
	const adim = () => {
		const z = int(r, 0, uzak ? 29 : 22);
		k++;
		return adimlar[z]();
	};
	return ["git init", "echo ilk > a.txt", "git add .", "git commit -m ilk", ...(uzak ? [`git remote add origin ${ADRES}`, "git push -u origin main"] : []), ...Array.from({ length: 26 }, adim)];
}
